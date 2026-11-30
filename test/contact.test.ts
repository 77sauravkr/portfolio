import { describe, expect, it } from 'vitest'
import { parseMessage } from '../api/_contact'

const good = { name: ' Asha ', email: 'asha@example.com', message: 'We would like to talk.' }

describe('parseMessage', () => {
  it('trims and accepts a valid message', () => {
    expect(parseMessage(good)).toEqual({ ok: true, spam: false, value: { ...good, name: 'Asha' } })
  })

  it.each([
    ['no body', undefined],
    ['missing name', { ...good, name: '  ' }],
    ['bad email', { ...good, email: 'asha@' }],
    ['short message', { ...good, message: 'hi' }],
    ['long message', { ...good, message: 'a'.repeat(2001) }],
    ['operator instead of string', { ...good, email: { $ne: null } }],
  ])('rejects %s', (_label, body) => {
    expect(parseMessage(body).ok).toBe(false)
  })

  it('keeps messages from visitors whose browser autofills a company', () => {
    expect(parseMessage({ ...good, company: 'Acme' })).toMatchObject({ ok: true, spam: false })
  })

  it('flags the hidden field as spam', () => {
    expect(parseMessage({ ...good, hp_ref: 'x' })).toMatchObject({ ok: true, spam: true })
  })
})
