import { useState, type FormEvent } from 'react'
import { profile } from './data'

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string; draft: string }

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    const draft = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${data.name}`)}&body=${encodeURIComponent(data.message)}`
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) return setStatus({ kind: 'error', message: result.error ?? 'That did not go through.', draft })
      form.reset()
      setStatus({ kind: 'sent' })
    } catch {
      setStatus({ kind: 'error', message: 'You seem to be offline.', draft })
    }
  }

  return (
    <section id="contact" className="section">
      <h2>Say hello.</h2>
      <p className="lead">
        A role, a project or a question. Write here or email{' '}
        <a href={`mailto:${profile.email}`}>{profile.email}</a>.
      </p>
      <form className="card form" onSubmit={send}>
        <label>
          Name
          <input name="name" required maxLength={80} autoComplete="name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required maxLength={120} autoComplete="email" />
        </label>
        <label className="wide">
          Message
          <textarea name="message" required minLength={10} maxLength={2000} rows={5} />
        </label>
        <input className="trap" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button className="button" disabled={status.kind === 'sending'}>
          {status.kind === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        <p className="status" role="status">
          {status.kind === 'sent' && 'Got it. Thank you, I will write back.'}
          {status.kind === 'error' && (
            <>
              {status.message} <a href={status.draft}>Send it by email instead</a>.
            </>
          )}
        </p>
      </form>
    </section>
  )
}
