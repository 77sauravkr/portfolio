import { useRef, useState } from 'react'
import { highlights, jobs } from './data'

// "a **b** c" -> a <strong>b</strong> c
const rich = (text: string) => text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))

export function Experience() {
  const [view, setView] = useState<'carousel' | 'list'>('carousel')
  const track = useRef<HTMLUListElement>(null)
  const step = (direction: number) => {
    const el = track.current
    const card = el?.firstElementChild as HTMLElement | null | undefined
    if (el && card) el.scrollBy({ left: direction * (card.offsetWidth + 16) })
  }

  return (
    <section id="experience" className="section">
      <h2>Where I have worked.</h2>
      <ul className="jobs">
        {jobs.map((job) => (
          <li key={job.company}>
            <strong>{job.company}</strong>
            <span>{job.role}</span>
            <span>{job.period}</span>
          </li>
        ))}
      </ul>

      <div className="work-bar">
        <div className="segmented" role="group" aria-label="Layout">
          <button type="button" aria-pressed={view === 'carousel'} onClick={() => setView('carousel')}>Carousel</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
        </div>
        {view === 'carousel' && (
          <div className="arrows">
            <button type="button" className="pill" onClick={() => step(-1)} aria-label="Previous">←</button>
            <button type="button" className="pill" onClick={() => step(1)} aria-label="Next">→</button>
          </div>
        )}
      </div>

      <ul ref={track} className={`work ${view}`} tabIndex={view === 'carousel' ? 0 : undefined} aria-label="What I did">
        {highlights.map((item) => (
          <li key={item.text} className="card">
            <p className="work-head">
              <strong>{item.company}</strong>
              <span>{item.area}</span>
            </p>
            <p className="work-text">{rich(item.text)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
