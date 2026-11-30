import type { ReactNode } from 'react'
import type { Stats } from '../api/_stats'
import { profile } from './data'
import { day, useStats } from './useStats'

// One accent; shades of it separate the parts of a chart.
const SHADES = [1, 0.7, 0.45, 0.3, 0.18]
const shade = (i: number) => `color-mix(in srgb, var(--accent) ${SHADES[i % SHADES.length] * 100}%, var(--surface))`

function Card(props: { mark: string; title: string; sub: string; href: string; action?: string; wide?: boolean; children: ReactNode }) {
  return (
    <article className={props.wide ? 'card profile-card span' : 'card profile-card'}>
      <header className="profile-head">
        <span className="mark" aria-hidden="true">{props.mark}</span>
        <div>
          <h3>{props.title}</h3>
          <p>{props.sub}</p>
        </div>
        <a className="open" href={props.href} target="_blank" rel="noreferrer" aria-label={`${props.action ?? 'Profile'}: ${props.title}`}>
          {props.action ?? 'Profile'} ↗
        </a>
      </header>
      {props.children}
    </article>
  )
}

function Ring({ parts, value, label }: { parts: { name: string; count: number }[]; value: number; label: string }) {
  const total = parts.reduce((sum, p) => sum + p.count, 0)
  let at = 0
  const stops = parts.map((p, i) => {
    const from = at
    at += (p.count / total) * 100
    return `${shade(i)} ${from}% ${at}%`
  })
  return (
    <div className="ring-row">
      <div className="ring" style={{ background: `conic-gradient(${stops.join(', ')})` }} aria-hidden="true">
        <div>
          <strong>{value}</strong>
          {label}
        </div>
      </div>
      <ul className="key">
        {parts.map((p, i) => (
          <li key={p.name}>
            <i style={{ background: shade(i) }} />
            {p.name}
            <strong>{p.count}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Tiles({ items }: { items: [string, string | number][] }) {
  return (
    <dl className="tiles">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Chips({ items }: { items: (string | [string, number])[] }) {
  return (
    <ul className="chips">
      {items.map((item) =>
        typeof item === 'string' ? (
          <li key={item}>{item}</li>
        ) : (
          <li key={item[0]}>
            {item[0]}
            <span>{item[1]}</span>
          </li>
        ),
      )}
    </ul>
  )
}

function Heatmap({ heat: contributions }: { heat: Stats['github']['heat'] }) {
  const cells = [...Array<string>(contributions.offset).fill('none'), ...contributions.levels]
  return (
    <div className="heat" role="img" aria-label={`GitHub activity from ${contributions.from} to ${contributions.to}`}>
      {cells.map((level, i) => (
        <i key={i} data-level={level} />
      ))}
    </div>
  )
}

// Share of public, non-forked repositories by their main language.
function languageShares(repos: Stats['github']['repos']): [string, number][] {
  const counts = new Map<string, number>()
  for (const r of repos) if (!r.fork && r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1)
  const total = [...counts.values()].reduce((a, b) => a + b, 0)
  const sorted = [...counts].sort((a, b) => b[1] - a[1])
  const top = sorted.slice(0, 4)
  const rest = sorted.slice(4).reduce((sum, [, n]) => sum + n, 0)
  if (rest) top.push(['Other', rest])
  return top.map(([name, n]) => [name, Math.round((n / total) * 100)])
}

export function Profiles() {
  const { stats, live } = useStats()
  const { leetcode, tuf, gfg, code360, github } = stats
  const languages = languageShares(github.repos)
  const stale = Object.values(live).length > 0 && Object.values(live).some((ok) => !ok)

  return (
    <section id="profiles" className="section">
      <h2>Practice, in public.</h2>
      <p className="lead">450+ problems solved across four sites. Open any profile and check.</p>
      <div className="profiles">
        <Card mark="LC" title="LeetCode" sub="@0_saurav_" href={profile.leetcode}>
          <Ring parts={leetcode.levels} value={leetcode.solved} label="solved" />
          <Chips items={leetcode.topics} />
          <p className="muted small">{[leetcode.language && `Mostly ${leetcode.language}`, leetcode.badge].filter(Boolean).join(' · ')}</p>
        </Card>

        <Card mark="TF" title="Take U Forward" sub="@_sourav" href={profile.tuf}>
          <Ring parts={tuf.levels} value={tuf.solved} label="solved" />
          <Tiles items={[['Best streak', tuf.streak]]} />
        </Card>

        <Card mark="GH" title="GitHub" sub="@77sauravkr" href={profile.github} wide>
          <Tiles items={[['Contributions, last year', github.contributions], ['Public repositories', github.repos.length]]} />
          <Heatmap heat={github.heat} />
          <div>
            <div className="langs" aria-hidden="true">
              {languages.map(([name, percent], i) => (
                <i key={name} style={{ flexGrow: percent, background: shade(i) }} />
              ))}
            </div>
            <ul className="legend">
              {languages.map(([name, percent], i) => (
                <li key={name}>
                  <i style={{ background: shade(i) }} />
                  {name} {percent}%
                </li>
              ))}
            </ul>
            <p className="muted small">Main language of each repository.</p>
          </div>
        </Card>

        <Card mark="GfG" title="GeeksforGeeks" sub="@77sauravihi" href={profile.gfg}>
          <Ring parts={gfg.levels} value={gfg.solved} label="solved" />
          <Tiles items={[['Coding score', gfg.score], ['Institute rank', gfg.rank]]} />
        </Card>

        <Card mark="C3" title="Code360 by Coding Ninjas" sub="@souravkr" href={profile.code360}>
          <Ring parts={[{ name: 'Coding', count: code360.coding }, { name: 'Quizzes', count: code360.quizzes }]} value={code360.coding + code360.quizzes} label="last year" />
          <Chips items={[`${code360.exp} EXP`, ...(code360.topper ? [`College monthly topper ×${code360.topper}`] : []), `Longest streak ${code360.streak} days`]} />
        </Card>

        <Card mark="in" title="LinkedIn" sub="in/souravkrr" href={profile.linkedin} action="Message">
          <p>Software Developer at Karios · Go, React.js, Node.js, REST APIs, SQL · Cloud storage (Ceph, iSCSI, NFS) · Ex-Infosys</p>
          <Chips items={['Bengaluru', 'Karios', 'VTU']} />
        </Card>

        <Card mark="N" title="Naukri" sub="Software Developer at Karios" href={profile.resume} action="Résumé">
          <Tiles items={[['Experience', '1 yr'], ['Based in', 'BLR']]} />
          <Chips items={['Go', 'React.js', 'Node.js', 'SQL', 'MongoDB']} />
        </Card>
      </div>
      <p className="muted small" role="status">
        Coding and GitHub numbers refresh on their own. Last read {day(stats.updated)}.
        {stale && ' A site did not answer, so some numbers are the saved ones.'}
      </p>
    </section>
  )
}
