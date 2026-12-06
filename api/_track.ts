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
