import { useState, type FormEvent } from 'react'
import { profile } from './data'

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string; draft: string }

// Opens WhatsApp with the text filled in; the visitor sends it from their own account.
export const whatsappLink = (text: string) => `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  function sendOnWhatsApp(form: HTMLFormElement) {
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()
    const text = message ? `${message}${name ? `\n\n- ${name}` : ''}` : 'Hi Sourav, I saw your portfolio.'
    window.open(whatsappLink(text), '_blank', 'noopener')
  }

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
      <p className="actions start">
        <a className="button ghost" href={whatsappLink('Hi Sourav, I saw your portfolio.')} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a className="button ghost" href={profile.linkedin} target="_blank" rel="noreferrer">
          Message on LinkedIn
        </a>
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
        <input className="trap" name="hp_ref" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="actions start wide">
          <button className="button" disabled={status.kind === 'sending'}>
            {status.kind === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          <button type="button" className="button ghost" onClick={(e) => sendOnWhatsApp(e.currentTarget.form!)}>
            Send on WhatsApp
          </button>
        </div>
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
