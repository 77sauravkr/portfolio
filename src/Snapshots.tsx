import { useState } from 'react'
import { snapshots, type Snapshot } from './data'

function Detail({ snapshot, earlier = [] }: { snapshot: Snapshot; earlier?: string[] }) {
  return (
    <>
      <p className="muted small">{snapshot.period}</p>
      <h3>{snapshot.title}</h3>
      <p className="place">{snapshot.place}</p>
      <ul className="points">
        {snapshot.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {snapshot.added.length > 0 && (
        <ul className="added" aria-label={earlier.length ? 'Skills so far, new ones marked with a plus' : 'Skills added in this snapshot'}>
          {earlier.map((skill) => (
            <li key={skill} className="earlier">{skill}</li>
          ))}
          {snapshot.added.map((skill) => (
            <li key={skill}>+ {skill}</li>
          ))}
        </ul>
      )}
    </>
  )
}

export function Snapshots() {
  const latest = snapshots.length - 1
  const [index, setIndex] = useState(latest)
  const [showAll, setShowAll] = useState(false)
  const total = snapshots.slice(0, index + 1).reduce((sum, s) => sum + s.added.length, 0)

  return (
    <section id="journey" className="section">
      <h2>My journey, in snapshots.</h2>
      <p className="lead">I work on volume snapshots. So here is mine. Drag back in time.</p>

      {!showAll && (
        <div className="card snapshot">
          <div className="scrub">
            <input
              type="range"
              min={0}
              max={latest}
              value={index}
              onChange={(e) => setIndex(Number(e.target.value))}
              aria-label="Pick a snapshot"
              aria-valuetext={`${snapshots[index].tag}, ${snapshots[index].title}`}
              style={{ '--fill': `${(index / latest) * 100}%` } as React.CSSProperties}
            />
            <div className="ticks">
              {snapshots.map((s, i) => (
                <button key={s.tag} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
                  {s.tag}
                </button>
              ))}
            </div>
          </div>
          <div className="snapshot-body">
            <div key={index} className="settle">
              <Detail snapshot={snapshots[index]} earlier={snapshots.slice(0, index).flatMap((s) => s.added)} />
            </div>
            <p className="total">
              <strong key={total} className="settle">{total}</strong>
              <span>skills on disk</span>
            </p>
          </div>
        </div>
      )}

      {showAll && (
        <ol className="all">
          {[...snapshots].reverse().map((s) => (
            <li key={s.tag} className="card">
              <Detail snapshot={s} />
            </li>
          ))}
        </ol>
      )}

      <button type="button" className="link" onClick={() => setShowAll(!showAll)}>
        {showAll ? 'Back to the slider' : 'Show every snapshot'}
      </button>
    </section>
  )
}
