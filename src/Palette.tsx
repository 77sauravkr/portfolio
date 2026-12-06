import { useEffect, useRef, useState } from 'react'
import { profile } from './data'
import { trackResume } from './track'

export type Command = { label: string; run: () => void }

const go = (hash: string) => () => {
  location.hash = ''
  location.hash = hash
}
const open = (url: string) => () => void window.open(url, '_blank', 'noopener')

export const commands: Command[] = [
  { label: 'Go to experience', run: go('experience') },
  { label: 'Go to projects', run: go('work') },
  { label: 'Go to repositories', run: go('repos') },
  { label: 'Go to journey', run: go('journey') },
  { label: 'Go to skills', run: go('skills') },
  { label: 'Go to profiles', run: go('profiles') },
  { label: 'Message on WhatsApp', run: open(`https://wa.me/${profile.whatsapp}`) },
  { label: 'Write to me', run: go('contact') },
  { label: 'Open resume', run: () => { trackResume(); open(profile.resume)() } },
  { label: 'Open GitHub', run: open(profile.github) },
  { label: 'Open LinkedIn', run: open(profile.linkedin) },
  { label: 'Open LeetCode', run: open(profile.leetcode) },
  { label: 'Open Take U Forward', run: open(profile.tuf) },
  { label: 'Open GeeksforGeeks', run: open(profile.gfg) },
  { label: 'Open Code360', run: open(profile.code360) },
]

export function Palette() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const matches = commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))

  const show = () => {
    setQuery('')
    if (!dialog.current?.open) dialog.current?.showModal()
  }
  const run = (command?: Command) => {
    if (!command) return
    dialog.current?.close()
    command.run()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        show()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button type="button" className="pill palette-open" onClick={show} title="Jump to a section or open a link">
        Quick search <kbd>⌘K</kbd>
      </button>
      <dialog ref={dialog} className="palette" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(matches[0])
          }}
        >
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Where to?" aria-label="Search commands" />
        </form>
        <ul>
          {matches.map((c) => (
            <li key={c.label}>
              <button type="button" onClick={() => run(c)}>
                {c.label}
              </button>
            </li>
          ))}
          {matches.length === 0 && <li className="empty">Nothing by that name. Try “projects” or “resume”.</li>}
        </ul>
      </dialog>
    </>
  )
}
