import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { MongoClient } from 'mongodb'
import { parseMessage, type Message } from './_contact.js'

type Request = IncomingMessage & { body?: unknown }
type Response = ServerResponse

const LIMIT_PER_HOUR = 5
let client: Promise<MongoClient> | undefined

function connect(uri: string) {
  client ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 3 }).connect().catch((error) => {
    client = undefined
    throw error
  })
  return client
}

function reply(res: Response, status: number, body: object) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return reply(res, 405, { error: 'Use POST.' })
  }
  let body: unknown
  try {
    body = req.body
  } catch {
    return reply(res, 400, { error: 'Send the form as JSON.' })
  }
  const parsed = parseMessage(body)
  if (!parsed.ok) return reply(res, 400, { error: parsed.error })
  if (parsed.spam) return reply(res, 200, { ok: true })

  const uri = process.env.MONGODB_URI
  const mailKey = process.env.RESEND_API_KEY
  if (!uri && !mailKey) return reply(res, 503, { error: 'The form is not connected yet.' })

  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim()
  const ipHash = createHash('sha256').update(ip).digest('hex')
  if (tooMany(ipHash)) return reply(res, 429, { error: 'That is a lot of messages. Try again in an hour.' })

  // Either one reaching me is enough, so a broken database does not lose the email and vice versa.
  const jobs = [uri && save(uri, parsed.value, ipHash), mailKey && email(mailKey, parsed.value)].filter(Boolean)
  const results = await Promise.allSettled(jobs as Promise<void>[])
  for (const result of results) {
    if (result.status === 'rejected') {
      // Name and numeric code only: driver messages can echo connection details.
      const { name, code } = result.reason as { name?: string; code?: number | string }
      console.error('contact: delivery failed', name, code)
    }
  }
  if (!results.some((r) => r.status === 'fulfilled')) {
    return reply(res, 500, { error: 'Your message could not be delivered.' })
  }
  if (process.env.CALLMEBOT_APIKEY) await alertOnWhatsApp(process.env.CALLMEBOT_APIKEY)
  return reply(res, 201, { ok: true })
}

// A nudge to go and read the mail. It carries nothing the visitor typed, because CallMeBot is a
// third party that takes the text in the URL. A failure here never fails the visitor's message.
async function alertOnWhatsApp(key: string) {
  const url = new URL('https://api.callmebot.com/whatsapp.php')
  url.searchParams.set('phone', process.env.WHATSAPP_PHONE ?? '917764875287')
  url.searchParams.set('text', 'New message on your portfolio. Check your email.')
  url.searchParams.set('apikey', key)
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) console.error('contact: whatsapp alert failed', res.status)
  } catch (error) {
    // The URL holds the key, so only the error name is logged.
    console.error('contact: whatsapp alert failed', error instanceof Error ? error.name : 'unknown')
  }
}

// Best effort: counts reset when the function instance restarts.
const sent = new Map<string, number[]>()

function tooMany(key: string, now = Date.now()) {
  const recent = (sent.get(key) ?? []).filter((time) => now - time < 60 * 60 * 1000)
  if (recent.length >= LIMIT_PER_HOUR) return true
  sent.set(key, [...recent, now])
  return false
}

async function save(uri: string, message: Message, ipHash: string) {
  const messages = (await connect(uri)).db('portfolio').collection('messages')
  const since = new Date(Date.now() - 60 * 60 * 1000)
  if ((await messages.countDocuments({ ipHash, createdAt: { $gt: since } })) >= LIMIT_PER_HOUR) {
    throw Object.assign(new Error(), { name: 'RateLimited' })
  }
  await messages.insertOne({ ...message, ipHash, createdAt: new Date() })
}

async function email(key: string, { name, email: from, message }: Message) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO ?? '77sauravkumar@gmail.com'],
      reply_to: from,
      subject: `Portfolio message from ${name.replace(/[\r\n]+/g, ' ')}`,
      text: `${message}\n\nFrom: ${name} <${from}>`,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw Object.assign(new Error(), { name: 'MailError', code: res.status })
}
