import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../api/contact'

const body = { name: 'Asha', email: 'asha@example.com', message: 'We would like to talk.' }

async function post(payload: object, ip = '1.1.1.1') {
  const res = { statusCode: 0, setHeader() {}, end: vi.fn() }
  await handler({ method: 'POST', headers: { 'x-forwarded-for': ip }, body: payload } as never, res as never)
  return res.statusCode
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('contact handler', () => {
  it('says it is not connected when nothing is configured', async () => {
    vi.stubEnv('MONGODB_URI', '')
    vi.stubEnv('RESEND_API_KEY', '')
    expect(await post(body)).toBe(503)
  })

  it('emails the message to the owner with the visitor as reply address', async () => {
    vi.stubEnv('MONGODB_URI', '')
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    const send = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', send)
    expect(await post(body, '2.2.2.2')).toBe(201)
    expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({ reply_to: body.email })
  })

  it('reports failure instead of pretending when the mail service rejects', async () => {
    vi.stubEnv('MONGODB_URI', '')
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await post(body, '3.3.3.3')).toBe(500)
  })

  it('limits one address to five messages an hour', async () => {
    vi.stubEnv('MONGODB_URI', '')
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))
    for (let i = 0; i < 5; i++) expect(await post(body, '4.4.4.4')).toBe(201)
    expect(await post(body, '4.4.4.4')).toBe(429)
  })

  it('sends a WhatsApp alert that carries nothing the visitor typed', async () => {
    vi.stubEnv('MONGODB_URI', '')
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubEnv('CALLMEBOT_APIKEY', 'bot-key')
    const send = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', send)
    expect(await post(body, '5.5.5.5')).toBe(201)
    const url = String(send.mock.calls[1][0])
    expect(url).toContain('api.callmebot.com')
    for (const value of Object.values(body)) expect(decodeURIComponent(url.replaceAll('+', ' '))).not.toContain(value)
  })

  it('still accepts the message when the WhatsApp alert fails', async () => {
    vi.stubEnv('MONGODB_URI', '')
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubEnv('CALLMEBOT_APIKEY', 'bot-key')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true }).mockRejectedValueOnce(new Error('down')))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await post(body, '6.6.6.6')).toBe(201)
  })
})
