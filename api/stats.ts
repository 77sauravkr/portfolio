import type { IncomingMessage, ServerResponse } from 'node:http'
import { collect } from './_stats.js'

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  const { data, failed } = await collect()
  if (failed.length) console.warn('stats: could not read', failed.join(', '))
  // Vercel's CDN keeps the answer, so the profiles are read a few times a day, not on every visit.
  const fresh = failed.length ? 900 : 21600
  res.statusCode = 200
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${fresh}, stale-while-revalidate=86400`)
  res.end(JSON.stringify({ updated: new Date().toISOString(), ...data }))
}
