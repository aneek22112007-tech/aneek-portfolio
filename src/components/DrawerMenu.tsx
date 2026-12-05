import { useEffect, useRef } from 'react'
import { PERSON } from '../data/portfolioData'

interface DrawerMenuProps {
  open: boolean
  onClose: () => void
}

const LINKS = [
  { href: '#home', label: 'Gateway' },
  { href: '#about', label: 'Identity' },
  { href: '#github', label: 'Live GitHub' },
  { href: '#skills', label: 'Skills & Honors' },
  { href: '#work', label: '3D Exhibits' },
  { href: '#archive', label: 'All Projects' },
  { href: '#contact', label: 'Contact' },
]

export function DrawerMenu({ open, onClose }: DrawerMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const resumeHref = `${import.meta.env.BASE_URL}aneek-das-resume.pdf`

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onCloseEvent = () => {
      if (open) onClose()
    }
    const onPointerClick = (e: MouseEvent) => {
      const sheet = dialog.querySelector('.drawer-sheet')
      if (sheet && !sheet.contains(e.target as Node)) {
        onClose()
      }
    }

    dialog.addEventListener('close', onCloseEvent)
    dialog.addEventListener('click', onPointerClick)
    return () => {
      dialog.removeEventListener('close', onCloseEvent)
      dialog.removeEventListener('click', onPointerClick)
    }
  }, [open, onClose])

  return (
    <dialog
      ref={dialogRef}
      id="site-drawer"
      className="drawer-dialog"
      aria-label="Site navigation"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="drawer-sheet">
        <svg className="drawer-curve" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d="M100 0 L100 1000 L100 1000 Q-40 500 100 0 Z" fill="#060814" />
        </svg>

        <div className="drawer-watermark" aria-hidden="true">
          ANEEK
        </div>

        <div className="drawer-top">
          <span className="drawer-kicker">Navigation</span>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close navigation menu"
            autoFocus
          >
            ✕
          </button>
        </div>

        <nav className="drawer-nav" aria-label="Drawer links">
          <ul>
            {LINKS.map((item, idx) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => {
                    onClose()
                  }}
                >
                  <span className="drawer-idx">0{idx + 1}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="drawer-footer">
          <a href={resumeHref} download>
            Resume PDF
          </a>
          <a href={PERSON.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={PERSON.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={`mailto:${PERSON.email}`}>Email</a>
        </div>
      </div>
    </dialog>
  )
}
