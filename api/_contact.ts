export type Message = { name: string; email: string; message: string }

export type Parsed = { ok: true; value: Message; spam: boolean } | { ok: false; error: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function parseMessage(body: unknown): Parsed {
  if (typeof body !== 'object' || body === null) return { ok: false, error: 'Send the form as JSON.' }
  const field = (key: string) => {
    const value = (body as Record<string, unknown>)[key]
    return typeof value === 'string' ? value.trim() : ''
  }
  const value = { name: field('name'), email: field('email'), message: field('message') }
  if (!value.name || value.name.length > 80) return { ok: false, error: 'Add your name (80 characters at most).' }
  if (!EMAIL.test(value.email) || value.email.length > 120) return { ok: false, error: 'That email does not look right.' }
  if (value.message.length < 10 || value.message.length > 2000) {
    return { ok: false, error: 'Write between 10 and 2000 characters.' }
  }
  // A hidden field people never see; bots fill it. The name means nothing so autofill leaves it alone.
  return { ok: true, value, spam: field('hp_ref') !== '' }
}
