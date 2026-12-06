// Anonymous visit signals. A visit only reports itself when it arrives through one of my tagged
// links (for example souravkr.in/?ref=linkedin), and a resume open reports once per page load.
const KEY = 'visit-ref'

function send(payload: { event: 'visit' | 'resume'; ref: string }) {
  try {
    const body = new Blob([JSON.stringify(payload)], { type: 'application/json' })
    if (!navigator.sendBeacon?.('/api/track', body)) {
      void fetch('/api/track', { method: 'POST', body, keepalive: true })
    }
  } catch {
    // Tracking must never break the page.
  }
}

function currentRef() {
  try {
    return sessionStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

export function startTracking() {
  const ref = new URLSearchParams(location.search).get('ref')?.toLowerCase() ?? ''
  if (ref) {
    let first = true
    try {
      first = sessionStorage.getItem(KEY) !== ref
      sessionStorage.setItem(KEY, ref)
    } catch {
      // Private mode: report anyway.
    }
    if (first) send({ event: 'visit', ref })
  }
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a')
    if (link?.getAttribute('href')?.endsWith('.pdf')) trackResume()
  })
}

export function trackResume() {
  send({ event: 'resume', ref: currentRef() })
}
