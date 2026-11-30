import { useState } from 'react'
import { profile } from './data'
import { day, useStats } from './useStats'

export function Repos() {
  const { repos } = useStats().stats.github
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('All')
  const languages = ['All', ...new Set(repos.map((r) => r.language).filter(Boolean))]
  const shown = repos.filter(
    (r) =>
      (language === 'All' || r.language === language) &&
      `${r.name} ${r.description}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <section id="repos" className="section">
      <h2>Every public repository.</h2>
      <p className="lead">{repos.length} on GitHub, newest work first. This list updates itself.</p>
      <div className="filters">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search repositories" aria-label="Search repositories" />
        <div className="chips">
          {languages.map((name) => (
            <button key={name} type="button" aria-pressed={name === language} onClick={() => setLanguage(name)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <ul className="repos">
        {shown.map((r) => (
          <li key={r.name}>
            <a className="card repo" href={r.url} target="_blank" rel="noreferrer">
              <strong>{r.name}</strong>
              {r.description && <span>{r.description}</span>}
              <small>
                {[r.language, r.fork && 'Fork', r.archived && 'Archived', `Updated ${day(r.pushed)}`].filter(Boolean).join(' · ')}
              </small>
            </a>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="muted">
          Nothing matches. Try another word, or <a href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer">look on GitHub</a>.
        </p>
      )}
    </section>
  )
}
