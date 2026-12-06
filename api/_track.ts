// What a visit alert may contain. Nothing here identifies a person: no IP, no name.
export const REFS = ['linkedin', 'naukri', 'github', 'leetcode', 'tuf', 'amazon', 'referral', 'whatsapp', 'email', 'resume'] as const
const EVENTS = ['visit', 'resume'] as const

export type TrackEvent = { event: (typeof EVENTS)[number]; ref: string }

export function parseTrack(body: unknown): TrackEvent | undefined {
  if (typeof body !== 'object' || body === null) return undefined
  const { event, ref } = body as Record<string, unknown>
  if (!EVENTS.includes(event as never)) return undefined
  const clean = typeof ref === 'string' ? ref.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30) : ''
  // A visit only alerts when it came through one of my own tagged links; the rest is plain analytics.
  if (event === 'visit' && !(REFS as readonly string[]).includes(clean)) return undefined
  return { event: event as TrackEvent['event'], ref: clean || 'direct' }
}

export function device(userAgent: string) {
  if (/iPhone|Android.*Mobile/i.test(userAgent)) return 'phone'
  if (/iPad|Tablet|Android/i.test(userAgent)) return 'tablet'
  return 'laptop or desktop'
}

export function where(country?: string, city?: string) {
  const safe = (v?: string) => (v ? decodeURIComponent(v).replace(/[^\p{L}\p{N} .,'-]/gu, '').slice(0, 40) : '')
  return [safe(city), safe(country)].filter(Boolean).join(', ') || 'unknown place'
}
