import type { IncomingMessage, ServerResponse } from 'node:http'
import { createHash } from 'node:crypto'
import { put } from '@vercel/blob'
import { device, eventPath, parseTrack, place, where, type TrackEvent } from './_track.js'

type Request = IncomingMessage & { body?: unknown }

const LIMIT_PER_HOUR = 60
// Best effort: resets when the function instance restarts.
const seen = new Map<string, number[]>()
function tooMany(key: string, now = Date.now()) {
  const recent = (seen.get(key) ?? []).filter((time) => now - time < 60 * 60 * 1000)
  if (recent.length >= LIMIT_PER_HOUR) return true
  seen.set(key, [...recent, now])
  return false
}

function header(req: Request, name: string) {
  const value = req.headers[name]
  return Array.isArray(value) ? value[0] : value
}

export default async function handler(req: Request, res: ServerResponse) {
  res.setHeader('Cache-Control', 'no-store')
  res.statusCode = 204
  if (req.method !== 'POST') {
    res.statusCode = 405
    return res.end()
  }
  const track = parseTrack(req.body)
  const storage = process.env.BLOB_READ_WRITE_TOKEN
  const mailKey = process.env.RESEND_API_KEY
  const ip = String(header(req, 'x-forwarded-for') ?? '').split(',')[0].trim()
  // The hash only rate limits; it is never stored or sent anywhere.
  if (!track || (!storage && !mailKey) || tooMany(createHash('sha256').update(ip).digest('hex'))) return res.end()

  const country = place(header(req, 'x-vercel-ip-country'))
  const city = place(header(req, 'x-vercel-ip-city'))
  const kind = device(header(req, 'user-agent') ?? '')
  await Promise.allSettled([
    storage && store(track, { country, city, device: kind }),
    mailKey && track.alert && notify(mailKey, track, where(country, city), kind),
  ])
  res.end()
}

async function store(track: TrackEvent, at: { country: string; city: string; device: string }) {
  try {
    await put(eventPath(track, at), '.', { access: 'private', addRandomSuffix: false, contentType: 'text/plain' })
  } catch (error) {
    // Name only: SDK messages can echo store details.
    console.error('track: store failed', error instanceof Error ? error.name : 'unknown')
  }
}

async function notify(key: string, track: TrackEvent, at: string, kind: string) {
  const what = track.event === 'resume' ? 'Someone opened your resume' : 'Someone visited your portfolio'
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO ?? '77sauravkumar@gmail.com'],
        subject: `${what} (${track.ref})`,
        text: `${what}.\n\nCame from: ${track.ref}\nPlace (approximate): ${at}\nDevice: ${kind}\nTime: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!sent.ok) console.error('track: mail failed', sent.status)
  } catch (error) {
    console.error('track: mail failed', error instanceof Error ? error.name : 'unknown')
  }
}
