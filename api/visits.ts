import { timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { MongoClient } from 'mongodb'

let client: Promise<MongoClient> | undefined
function connect(uri: string) {
  client ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 2 }).connect().catch((error) => {
    client = undefined
    throw error
  })
  return client
}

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

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const key = req.headers['x-stats-key']
  if (!allowed(Array.isArray(key) ? key[0] : key, process.env.STATS_KEY)) return reply(res, 401, { error: 'Wrong key.' })
  const uri = process.env.MONGODB_URI
  if (!uri) return reply(res, 503, { error: 'The database is not connected yet.' })
  try {
    const events = (await connect(uri)).db('portfolio').collection('events')
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const top = (field: string, type?: string, limit = 8) => [
      { $match: { createdAt: { $gte: since }, ...(type ? { type } : {}) } },
      { $group: { _id: `$${field}`, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
    ]
    const [[days], refs, countries, devices, clicks, resumes, recent] = await Promise.all([
      events.aggregate([
        { $match: { createdAt: { $gte: since }, type: 'visit' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $group: { _id: null, days: { $push: { day: '$_id', count: '$count' } }, total: { $sum: '$count' } } },
      ]).toArray().then((rows) => (rows.length ? rows : [{ days: [], total: 0 }])),
      events.aggregate(top('ref', 'visit')).toArray(),
      events.aggregate(top('country', 'visit')).toArray(),
      events.aggregate(top('device', 'visit')).toArray(),
      events.aggregate(top('label', 'click', 12)).toArray(),
      events.countDocuments({ type: 'resume', createdAt: { $gte: since } }),
      events.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(25).toArray(),
    ])
    return reply(res, 200, { days: days.days, visits: days.total, refs, countries, devices, clicks, resumes, recent })
  } catch (error) {
    console.error('visits: read failed', error instanceof Error ? error.name : 'unknown')
    return reply(res, 500, { error: 'Could not read the visits.' })
  }
}
