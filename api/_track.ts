// What a visit record may contain. Nothing here identifies a person: no IP, no name.
export const REFS = ['linkedin', 'naukri', 'github', 'leetcode', 'tuf', 'amazon', 'referral', 'whatsapp', 'email', 'resume'] as const

export type TrackEvent = {
  event: 'visit' | 'resume' | 'click'
  ref: string
  label: string
  /** Worth an email: a résumé open, or a visit through one of my tagged links. */
  alert: boolean
}

const slug = (value: unknown, max: number, allowed: RegExp) =>
  typeof value === 'string' ? value.toLowerCase().replace(allowed, '').slice(0, max) : ''

export function parseTrack(body: unknown): TrackEvent | undefined {
  if (typeof body !== 'object' || body === null) return undefined
  const { event, ref, label } = body as Record<string, unknown>
  const cleanRef = slug(ref, 30, /[^a-z0-9-]/g) || 'direct'
  if (event === 'visit') return { event, ref: cleanRef, label: '', alert: (REFS as readonly string[]).includes(cleanRef) }
  if (event === 'resume') return { event, ref: cleanRef, label: '', alert: true }
  if (event === 'click') {
    const clean = slug(label, 80, /[^a-z0-9./_-]/g)
    return clean ? { event, ref: cleanRef, label: clean, alert: false } : undefined
  }
  return undefined
}

export function device(userAgent: string) {
  if (/iPhone|Android.*Mobile/i.test(userAgent)) return 'phone'
  if (/iPad|Tablet|Android/i.test(userAgent)) return 'tablet'
  return 'laptop or desktop'
}

export function place(value?: string) {
  if (!value) return ''
  let text = value
  try {
    text = decodeURIComponent(value)
  } catch {
    // Keep the raw header.
  }
  return text.replace(/[^\p{L}\p{N} .,'-]/gu, '').slice(0, 40)
}

export function where(country?: string, city?: string) {
  return [place(city), place(country)].filter(Boolean).join(', ') || 'unknown place'
}

// An event is stored as an empty file whose name carries the data, so reading the stats needs a
// listing only. Fields never contain "~" (they are cleaned first) and "/" becomes "!".
export type Stored = { type: string; ref: string; label: string; country: string; city: string; device: string; at: Date }

const field = (value: string) => encodeURIComponent(value.replace(/\//g, '!') || '-')

export function eventPath(track: TrackEvent, where: { country: string; city: string; device: string }, now = new Date(), random = Math.random().toString(36).slice(2, 8)) {
  const day = now.toISOString().slice(0, 10)
  const name = [now.getTime(), track.event, track.ref, track.label, where.country, where.city, where.device].map((v) => field(String(v))).join('~')
  // A fixed extension keeps the store from inserting its own suffix in the middle of the data.
  return `events/${day}/${name}~${random}.t`
}

export function readPath(pathname: string): Stored | undefined {
  const name = (pathname.split('/').pop() ?? '').replace(/\.t$/, '')
  const [time, type, ref, label, country, city, device] = name.split('~').map((v) => {
    try {
      const text = decodeURIComponent(v).replace(/!/g, '/')
      return text === '-' ? '' : text
    } catch {
      return ''
    }
  })
  const at = new Date(Number(time))
  if (!type || Number.isNaN(at.getTime())) return undefined
  return { type, ref, label, country, city, device, at }
}
