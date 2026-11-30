import { Contact } from './Contact'
import { numbers, profile, projects, skills, type Project } from './data'
import { Palette } from './Palette'
import { Practice } from './Practice'
import { Snapshots } from './Snapshots'
import { toggleTheme } from './theme'

const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={project.image ? 'card project feature' : 'card project'}>
      <div>
        <p className="status-tag" data-live={project.status === 'Live'}>{project.status}</p>
        <h3>{project.name}</h3>
        <p className="line">{project.line}</p>
        <p className="muted">{project.detail}</p>
        <p className="stack">{project.stack.join(' · ')}</p>
        <p className="links">
          {project.links.map((link) => (
            <a key={link.href} href={link.href} {...external(link.href)}>
              {link.label}
            </a>
          ))}
        </p>
      </div>
      {project.image && <img src={project.image.src} alt={project.image.alt} width={1400} height={875} loading="lazy" />}
    </article>
  )
}

export function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <nav aria-label="Main">
          <a className="brand" href="#top">{profile.name}</a>
          <a className="wide-only" href="#work">Work</a>
          <a className="wide-only" href="#journey">Journey</a>
          <a className="wide-only" href="#skills">Skills</a>
          <a className="wide-only" href="#practice">Practice</a>
          <a href="#contact">Contact</a>
          <Palette />
          <button type="button" className="pill" onClick={toggleTheme} aria-label="Switch light or dark theme">
            ◐
          </button>
        </nav>
      </header>

      <main id="main">
        <section id="top" className="hero">
          <p className="eyebrow">{profile.role} · {profile.city}</p>
          <h1>{profile.name}.</h1>
          <p className="tagline">I build cloud storage, and the screens people use to run it.</p>
          <p className="actions">
            <a className="button" href="#work">See my work</a>
            <a className="button ghost" href={profile.resume} target="_blank" rel="noreferrer">Résumé</a>
          </p>
          <dl className="numbers">
            {numbers.map((n) => (
              <div key={n.label}>
                <dt>{n.label}</dt>
                <dd>{n.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="work" className="section">
          <h2>Things I have built.</h2>
          <p className="lead">Open them, break them, read the code.</p>
          <div className="projects">
            {projects.map((p) => (
              <ProjectCard key={p.name} project={p} />
            ))}
          </div>
          <p><a href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer">Everything else is on GitHub</a></p>
        </section>

        <Snapshots />

        <section id="skills" className="section">
          <h2>What I work with.</h2>
          <dl className="card skills">
            {skills.map((s) => (
              <div key={s.group}>
                <dt>{s.group}</dt>
                <dd>{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
          <p className="muted">
            <a href={profile.steigen} target="_blank" rel="noreferrer">Runner-up at STEIGEN</a> (Shark Tank Acharya).
          </p>
        </section>

        <Practice />

        <Contact />
      </main>

      <footer className="footer">
        <p>
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={profile.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
          <a href={profile.tuf} target="_blank" rel="noreferrer">TUF</a>
          <a href={profile.gfg} target="_blank" rel="noreferrer">GeeksforGeeks</a>
          <a href={profile.code360} target="_blank" rel="noreferrer">Code360</a>
          <a href={`mailto:${profile.email}`}>Email</a>
        </p>
        <p className="muted small">© {new Date().getFullYear()} {profile.name}</p>
      </footer>
    </>
  )
}
