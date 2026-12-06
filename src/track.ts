// Anonymous visit signals. A visit is counted once per browser session, with the tag from a link
// such as souravkr.in/?ref=linkedin when there is one. Outbound clicks and résumé opens are counted too.
type Payload = { event: 'visit' | 'resume' | 'click'; ref: string; label?: string }

function send(payload: Payload) {
  try {
    const body = new Blob([JSON.stringify(payload)], { type: 'application/json' })
    if (!navigator.sendBeacon?.('/api/track', body)) {
      void fetch('/api/track', { method: 'POST', body, keepalive: true })
    }
  } catch {
    // Tracking must never break the page.
  }
}

function remember(key: string, value?: string) {
  try {
    if (value === undefined) return sessionStorage.getItem(key) ?? ''
    const same = sessionStorage.getItem(key) === value
    sessionStorage.setItem(key, value)
    return same ? 'same' : ''
  } catch {
    return ''
  }
}

const currentRef = () => remember('visit-ref')

export function startTracking() {
  const ref = new URLSearchParams(location.search).get('ref')?.toLowerCase() ?? ''
  if (ref) remember('visit-ref', ref)
  if (!remember('visit-sent')) {
    remember('visit-sent', '1')
    send({ event: 'visit', ref: ref || currentRef() })
  }
  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a')
    const href = link?.getAttribute('href')
    if (!href) return
    if (href.endsWith('.pdf')) return trackResume()
    try {
      const url = new URL(href, location.href)
      if (url.origin !== location.origin) send({ event: 'click', ref: currentRef(), label: url.host + url.pathname })
    } catch {
      // Not a URL, nothing to count.
    }
  })
}

export function trackResume() {
  send({ event: 'resume', ref: currentRef() })
}
