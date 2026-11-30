import { leetcode, platforms, profile, statsAsOf } from './data'

export function Practice() {
  return (
    <section id="practice" className="section">
      <h2>Practice, in public.</h2>
      <p className="lead">450+ problems solved across four sites. Check the numbers yourself.</p>
      <div className="practice">
        <a className="card leetcode" href={profile.leetcode} target="_blank" rel="noreferrer">
          <h3>LeetCode</h3>
          <p className="big">
            {leetcode.solved} <span>solved</span>
          </p>
          <div className="levels" aria-hidden="true">
            {leetcode.levels.map((level) => (
              <i key={level.name} style={{ flexGrow: level.count }} />
            ))}
          </div>
          <ul>
            {leetcode.levels.map((level) => (
              <li key={level.name}>
                {level.name} <strong>{level.count}</strong>
              </li>
            ))}
          </ul>
          <p className="muted small">{leetcode.note}</p>
        </a>
        {platforms.map((p) => (
          <a key={p.name} className="card platform" href={p.href} target="_blank" rel="noreferrer">
            <h3>{p.name}</h3>
            {p.value && (
              <p className="big">
                {p.value} <span>{p.unit}</span>
              </p>
            )}
            <p className="muted small">{p.note}</p>
          </a>
        ))}
      </div>
      <p className="muted small">As of {statsAsOf}.</p>
    </section>
  )
}
