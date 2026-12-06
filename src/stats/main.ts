import '../styles.css'
import './stats.css'

type Row = { _id: string | null; count: number }
type Data = {
  days: { day: string; count: number }[]
  visits: number
  resumes: number
  refs: Row[]
  countries: Row[]
  devices: Row[]
  clicks: Row[]
  recent: { type: string; ref: string; label: string; country: string; city: string; device: string; createdAt: string }[]
}

const app = document.getElementById('app')!
const el = (tag: string, text = '', cls = '') => {
  const node = document.createElement(tag)
  node.textContent = text
  if (cls) node.className = cls
  return node
}

function login(message = '') {
  app.replaceChildren(el('h1', 'Visits'))
  const form = document.createElement('form')
  const input = document.createElement('input')
  input.type = 'password'
  input.placeholder = 'Stats key'
  input.autocomplete = 'off'
  const button = el('button', 'Open', 'button') as HTMLButtonElement
  button.type = 'submit'
  form.append(input, button)
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    void load(input.value)
  })
  app.append(form)
  if (message) app.append(el('p', message, 'muted'))
}

function table(title: string, rows: Row[]) {
  const box = el('section', '', 'card')
  box.append(el('h2', title))
  if (!rows.length) box.append(el('p', 'Nothing yet', 'muted'))
  for (const row of rows) {
    const line = el('p', '', 'line')
    line.append(el('span', row._id ?? 'unknown'), el('b', String(row.count)))
    box.append(line)
  }
  return box
}

async function load(key: string) {
  const res = await fetch('/api/visits', { headers: { 'x-stats-key': key } })
  if (res.status === 401) return login('Wrong key.')
  if (!res.ok) return login(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? 'Could not load.')
  sessionStorage.setItem('stats-key', key)
  const data = (await res.json()) as Data
  app.replaceChildren(el('h1', 'Visits'), el('p', 'Last 30 days', 'muted'))
  const totals = el('div', '', 'totals')
  const total = (n: number, label: string) => {
    const box = el('div', '', 'card')
    box.append(el('strong', String(n)), el('span', label, 'muted'))
    return box
  }
  totals.append(total(data.visits, 'visits'), total(data.resumes, 'resume opens'))
  app.append(totals)
  const days = el('section', '', 'card')
  days.append(el('h2', 'Per day'))
  const max = Math.max(1, ...data.days.map((d) => d.count))
  for (const d of data.days.slice(-14)) {
    const line = el('p', '', 'line bar')
    const track = el('div', '', 'track')
    const bar = el('i')
    bar.style.width = `${(d.count / max) * 100}%`
    track.append(bar)
    line.append(el('span', d.day.slice(5)), track, el('b', String(d.count)))
    days.append(line)
  }
  app.append(days, table('Came from', data.refs), table('Countries', data.countries), table('Devices', data.devices), table('Links clicked', data.clicks))
  const recent = el('section', '', 'card')
  recent.append(el('h2', 'Latest'))
  for (const e of data.recent) {
    const when = new Date(e.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short' })
    recent.append(el('p', `${when} · ${e.type}${e.label ? ' ' + e.label : ''} · ${e.ref} · ${[e.city, e.country].filter(Boolean).join(', ') || '?'} · ${e.device}`, 'muted small'))
  }
  app.append(recent)
}

const saved = sessionStorage.getItem('stats-key')
if (saved) void load(saved)
else login()
