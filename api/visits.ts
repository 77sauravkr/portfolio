import { timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { list } from '@vercel/blob'
import { readPath, type Stored } from './_track.js'

function reply(res: ServerResponse, status: number, body: object) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export function allowed(given: unknown, expected: string | undefined) {
  if (!expected || typeof given !== 'string') return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function summarize(events: Stored[], now = new Date()) {
  const since = now.getTime() - 30 * 24 * 60 * 60 * 1000
  const recent = events.filter((e) => e.at.getTime() >= since).sort((a, b) => b.at.getTime() - a.at.getTime())
  const visits = recent.filter((e) => e.type === 'visit')
  const top = (rows: Stored[], key: 'ref' | 'country' | 'device' | 'label', limit = 8) => {
    const counts = new Map<string, number>()
    for (const row of rows) counts.set(row[key] || 'unknown', (counts.get(row[key] || 'unknown') ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([_id, count]) => ({ _id, count }))
  }
  const perDay = new Map<string, number>()
  for (const v of visits) {
    const day = new Date(v.at.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10)
    perDay.set(day, (perDay.get(day) ?? 0) + 1)
  }
  return {
    days: [...perDay].sort().map(([day, count]) => ({ day, count })),
    visits: visits.length,
    resumes: recent.filter((e) => e.type === 'resume').length,
    refs: top(visits, 'ref'),
    countries: top(visits, 'country'),
    devices: top(visits, 'device'),
    clicks: top(recent.filter((e) => e.type === 'click'), 'label', 12),
    recent: recent.slice(0, 25).map((e) => ({ ...e, createdAt: e.at.toISOString(), at: undefined })),
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const key = req.headers['x-stats-key']
  if (!allowed(Array.isArray(key) ? key[0] : key, process.env.STATS_KEY)) return reply(res, 401, { error: 'Wrong key.' })
  if (!process.env.BLOB_READ_WRITE_TOKEN) return reply(res, 503, { error: 'The storage is not connected yet.' })
  try {
    const events: Stored[] = []
    const days = new Set(Array.from({ length: 31 }, (_, i) => new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)))
    let cursor: string | undefined
    for (let page = 0; page < 30; page++) {
      const result = await list({ prefix: 'events/', cursor, limit: 1000 })
      for (const blob of result.blobs) {
        if (!days.has(blob.pathname.split('/')[1])) continue
        const event = readPath(blob.pathname)
        if (event) events.push(event)
      }
      if (!result.hasMore) break
      cursor = result.cursor
    }
    return reply(res, 200, summarize(events))
  } catch (error) {
    console.error('visits: read failed', error instanceof Error ? error.name : 'unknown')
    return reply(res, 500, { error: 'Could not read the visits.' })
  }
}
