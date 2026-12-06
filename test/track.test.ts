import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../api/track'
import { allowed } from '../api/visits'
import { device, parseTrack, where } from '../api/_track'

describe('parseTrack', () => {
  it('accepts a visit from one of my tagged links', () => {
    expect(parseTrack({ event: 'visit', ref: 'LinkedIn' })).toMatchObject({ event: 'visit', ref: 'linkedin', alert: true })
  })
  it('counts an untagged visit but does not alert on it', () => {
    expect(parseTrack({ event: 'visit', ref: 'spam-site' })).toMatchObject({ ref: 'spam-site', alert: false })
    expect(parseTrack({ event: 'visit' })).toMatchObject({ ref: 'direct', alert: false })
  })
  it('keeps a click label to safe characters and requires one', () => {
    expect(parseTrack({ event: 'click', label: 'GitHub.com/77sauravkr/<x>' })).toMatchObject({ label: 'github.com/77sauravkr/x', alert: false })
    expect(parseTrack({ event: 'click' })).toBeUndefined()
  })
  it('accepts a resume open with or without a tag, and strips odd characters', () => {
    expect(parseTrack({ event: 'resume' })).toMatchObject({ event: 'resume', ref: 'direct', alert: true })
    expect(parseTrack({ event: 'resume', ref: 'a<b>c' })).toMatchObject({ event: 'resume', ref: 'abc' })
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

describe('stats key', () => {
  it('only lets the exact key in', () => {
    expect(allowed('secret', 'secret')).toBe(true)
    expect(allowed('secreT', 'secret')).toBe(false)
    expect(allowed('secret', undefined)).toBe(false)
    expect(allowed(undefined, 'secret')).toBe(false)
  })
})

import { eventPath, readPath } from '../api/_track'
import { summarize } from '../api/visits'

describe('event files', () => {
  it('round-trips an event through its file name', () => {
    const now = new Date('2026-12-06T10:00:00Z')
    const path = eventPath({ event: 'click', ref: 'linkedin', label: 'github.com/77sauravkr', alert: false }, { country: 'IN', city: 'Bengaluru', device: 'phone' }, now)
    expect(path.startsWith('events/2026-12-06/')).toBe(true)
    expect(readPath(path)).toMatchObject({ type: 'click', ref: 'linkedin', label: 'github.com/77sauravkr', country: 'IN', city: 'Bengaluru', device: 'phone', at: now })
  })
  it('summarizes counts and ignores old events', () => {
    const now = new Date('2026-12-06T10:00:00Z')
    const mk = (type: string, ref: string, daysAgo: number) => ({ type, ref, label: '', country: 'IN', city: '', device: 'phone', at: new Date(now.getTime() - daysAgo * 86400000) })
    const s = summarize([mk('visit', 'linkedin', 1), mk('visit', 'linkedin', 2), mk('visit', 'direct', 3), mk('resume', 'linkedin', 1), mk('visit', 'old', 40)], now)
    expect(s.visits).toBe(3)
    expect(s.resumes).toBe(1)
    expect(s.refs[0]).toEqual({ _id: 'linkedin', count: 2 })
  })
})
