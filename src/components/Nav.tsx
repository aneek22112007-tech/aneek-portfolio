import { useEffect, useState } from 'react'
import { subscribeScene, sceneState } from '../scene/state'

const links = [
  { id: 'work', href: '#mcp-guard', label: 'Work' },
  { id: 'open-source', href: '#open-source', label: 'Open source' },
  { id: 'skills', href: '#skills', label: 'Skills' },
  { id: 'education', href: '#education', label: 'Education' },
  { id: 'contact', href: '#contact', label: 'Contact' },
]

function sectionFor(chapter: string) {
  if (['mcp-guard', 'fire-drill', 'nummuss', 'the-cut', 'cascade-sentinel', 'thirstcast'].includes(chapter)) {
    return 'work'
  }
  if (['the-join', 'open-source', 'rl'].includes(chapter)) return 'open-source'
  if (chapter === 'skills' || chapter === 'education' || chapter === 'contact') return chapter
  return ''
}

type Props = {
  recruiter: boolean
  onToggle: () => void
}

export function Nav({ recruiter, onToggle }: Props) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')

  useEffect(() => subscribeScene(() => setCurrent(sectionFor(sceneState.chapter))), [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const items = links.map((link) => (
    <a
      key={link.id}
      href={link.href}
      aria-current={current === link.id ? 'true' : undefined}
      onClick={() => setOpen(false)}
    >
      {link.label}
    </a>
  ))

  return (
    <header className="nav">
      <a className="brand" href="#top">
        Aneek Das
      </a>
      <nav className="nav-links" aria-label="Sections">
        {items}
      </nav>
      <div className="nav-actions">
        <button
          type="button"
          className="recruiter"
          aria-pressed={recruiter}
          onClick={onToggle}
        >
          {recruiter ? '3D mode' : 'Recruiter mode'}
        </button>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu-panel"
          onClick={() => setOpen((value) => !value)}
        >
          Menu
        </button>
      </div>
      <nav id="menu-panel" className="menu-panel" data-open={open} aria-label="Sections">
        {items}
      </nav>
    </header>
  )
}
