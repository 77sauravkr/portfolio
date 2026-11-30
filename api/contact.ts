import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { MongoClient } from 'mongodb'
import { parseMessage } from './_contact.js'

type Request = IncomingMessage & { body?: unknown }
type Response = ServerResponse

const LIMIT_PER_HOUR = 5
let client: Promise<MongoClient> | undefined

function connect(uri: string) {
  client ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 3 }).connect().catch((error) => {
    client = undefined
    throw error
  })
  return client
}

function reply(res: Response, status: number, body: object) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return reply(res, 405, { error: 'Use POST.' })
  }
  let body: unknown
  try {
    body = req.body
  } catch {
    return reply(res, 400, { error: 'Send the form as JSON.' })
  }
  const parsed = parseMessage(body)
  if (!parsed.ok) return reply(res, 400, { error: parsed.error })
  if (parsed.spam) return reply(res, 200, { ok: true })

  const uri = process.env.MONGODB_URI
  if (!uri) return reply(res, 503, { error: 'The form is not connected yet.' })

  try {
    const messages = (await connect(uri)).db('portfolio').collection('messages')
    const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim()
    const ipHash = createHash('sha256').update(ip).digest('hex')
    const since = new Date(Date.now() - 60 * 60 * 1000)
    const recent = await messages.countDocuments({ ipHash, createdAt: { $gt: since } })
    if (recent >= LIMIT_PER_HOUR) return reply(res, 429, { error: 'That is a lot of messages. Try again in an hour.' })
    await messages.insertOne({ ...parsed.value, ipHash, createdAt: new Date() })
    return reply(res, 201, { ok: true })
  } catch (error) {
    // Name and numeric code only: driver messages can echo connection details.
    const { name, code } = error as { name?: string; code?: number | string }
    console.error('contact: could not save', name, code)
    return reply(res, 500, { error: 'Your message could not be saved.' })
  }
}
