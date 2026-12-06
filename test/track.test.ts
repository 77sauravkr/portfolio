import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../api/track'
import { device, parseTrack, where } from '../api/_track'

describe('parseTrack', () => {
  it('accepts a visit from one of my tagged links', () => {
    expect(parseTrack({ event: 'visit', ref: 'LinkedIn' })).toEqual({ event: 'visit', ref: 'linkedin' })
  })
  it('ignores a visit with an unknown or missing tag', () => {
    expect(parseTrack({ event: 'visit', ref: 'spam-site' })).toBeUndefined()
    expect(parseTrack({ event: 'visit' })).toBeUndefined()
  })
  it('accepts a resume open with or without a tag, and strips odd characters', () => {
    expect(parseTrack({ event: 'resume' })).toEqual({ event: 'resume', ref: 'direct' })
    expect(parseTrack({ event: 'resume', ref: 'a<b>c' })).toEqual({ event: 'resume', ref: 'abc' })
  })
  it('rejects other events and bodies', () => {
    expect(parseTrack({ event: 'delete' })).toBeUndefined()
    expect(parseTrack(null)).toBeUndefined()
  })
})

describe('labels', () => {
  it('names the device and place', () => {
    expect(device('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')).toBe('phone')
    expect(device('Mozilla/5.0 (Macintosh)')).toBe('laptop or desktop')
    expect(where('IN', 'Bengaluru')).toBe('Bengaluru, IN')
    expect(where()).toBe('unknown place')
  })
})

describe('track handler', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })
  async function post(body: object, ip: string) {
    const res = { statusCode: 0, setHeader() {}, end: vi.fn() }
    await handler({ method: 'POST', headers: { 'x-forwarded-for': ip, 'x-vercel-ip-country': 'IN' }, body } as never, res as never)
    return res.statusCode
  }
  it('emails a resume open without any IP address in it', async () => {
    vi.stubEnv('RESEND_API_KEY', 'k')
    const send = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', send)
    expect(await post({ event: 'resume', ref: 'naukri' }, '9.9.9.9')).toBe(204)
    const sent = JSON.parse(send.mock.calls[0][1].body)
    expect(sent.subject).toContain('resume')
    expect(sent.text).not.toContain('9.9.9.9')
  })
  it('sends nothing for an untagged visit', async () => {
    vi.stubEnv('RESEND_API_KEY', 'k')
    const send = vi.fn()
    vi.stubGlobal('fetch', send)
    await post({ event: 'visit' }, '8.8.8.8')
    expect(send).not.toHaveBeenCalled()
  })
})
