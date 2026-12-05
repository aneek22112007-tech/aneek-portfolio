import { useState } from 'react'
import { soundEngine } from '../utils/sound'

interface NavProps {
  recruiter: boolean
  onToggleRecruiter: () => void
  menuOpen: boolean
  onToggleMenu: () => void
}

export function Nav({ recruiter, onToggleRecruiter, menuOpen, onToggleMenu }: NavProps) {
  const [soundOn, setSoundOn] = useState(false)

  const handleSound = () => {
    const next = soundEngine.toggle()
    setSoundOn(next)
    if (next) soundEngine.ping(640)
  }

  return (
    <header className="site-header">
      <a href="#home" className="brand-lockup">
        <span className="brand-copy" aria-hidden="true">
          ©
        </span>
        <span className="brand-text">
          <span className="brand-stack">
            <span className="brand-row">
              <span className="brand-muted">Code by</span>
              <span>Aneek</span>
            </span>
            <span className="brand-row" aria-hidden="true">
              <span>Aneek</span>
              <span className="brand-muted">Das</span>
            </span>
          </span>
        </span>
      </a>

      <nav className="header-quick-links" aria-label="Primary">
        <a href="#github">GitHub</a>
        <a href="#skills">Skills</a>
        <a href="#work">Works</a>
        <a href="#archive">All Projects</a>
        <a href="#contact">Contact</a>
      </nav>

      <div className="header-actions">
        <button
          type="button"
          className={`sound-btn${soundOn ? ' sound-btn--on' : ''}`}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Sound On' : 'Sound'}
          onClick={handleSound}
        >
          <span className="sound-btn__label">{soundOn ? 'Sound On' : 'Sound'}</span>
          <span className="sound-btn__bars" aria-hidden="true">
            <span className="sound-btn__bar" />
            <span className="sound-btn__bar" />
            <span className="sound-btn__bar" />
            <span className="sound-btn__bar" />
          </span>
        </button>

        <button
          type="button"
          className={`mode-pill${recruiter ? ' mode-pill--active' : ''}`}
          aria-pressed={recruiter}
          onClick={() => {
            soundEngine.ping(520)
            onToggleRecruiter()
          }}
        >
          {recruiter ? '3D Scene' : 'Recruiter 2D'}
        </button>

        <button
          type="button"
          className={`burger-btn${menuOpen ? ' burger-btn--active' : ''}`}
          aria-label={menuOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
          aria-expanded={menuOpen}
          aria-controls="site-drawer"
          onClick={() => {
            soundEngine.ping(680)
            onToggleMenu()
          }}
        >
          <span className="burger-btn__line" />
          <span className="burger-btn__line" />
        </button>
      </div>
    </header>
  )
}
