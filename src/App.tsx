import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArchiveSection } from './components/ArchiveSection'
import { CorridorHud } from './components/CorridorHud'
import { DrawerMenu } from './components/DrawerMenu'
import { Footer } from './components/Footer'
import { GitHubTelemetry } from './components/GitHubTelemetry'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { ProjectModal } from './components/ProjectModal'
import { SkillsSection } from './components/SkillsSection'
import { PERSON } from './data/portfolioData'
import { useSceneDriver } from './useSceneDriver'

const Scene = lazy(() => import('./scene/Scene').then((m) => ({ default: m.Scene })))

const VIEW_STORAGE_KEY = 'aneek-portfolio-view-v2'

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

function readInitialRecruiterMode(): boolean {
  try {
    return localStorage.getItem(VIEW_STORAGE_KEY) === 'recruiter'
  } catch {
    return false
  }
}

export function App() {
  const [recruiter, setRecruiter] = useState(readInitialRecruiterMode)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [loaderDone, setLoaderDone] = useState(recruiter)
  const [sceneReady, setSceneReady] = useState(false)

  const live = useSceneDriver(!recruiter, selectedProjectId !== null || menuOpen)

  useEffect(() => {
    const boot = document.getElementById('boot')
    if (boot) boot.remove()
    const id = window.setTimeout(() => setSceneReady(true), 60)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.view = recruiter ? 'recruiter' : 'scene'
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, recruiter ? 'recruiter' : 'scene')
    } catch {
      /* ignore */
    }
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [recruiter])

  const handleLoaderDone = useCallback(() => {
    setLoaderDone(true)
    window.setTimeout(() => ScrollTrigger.refresh(), 120)
  }, [])

  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>

      {!loaderDone && <Loader skipImmediate={recruiter} onDone={handleLoaderDone} />}

      <Nav
        recruiter={recruiter}
        onToggleRecruiter={() => setRecruiter((v) => !v)}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((v) => !v)}
      />

      <DrawerMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      {!recruiter && sceneReady && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <Scene live={live} onProjectClick={(id) => setSelectedProjectId(id)} />
          </Suspense>
        </SceneErrorBoundary>
      )}

      <main className="page-main">
        {/* ACT 1: HERO */}
        <section id="home" className="hero-section" data-act="hero">
          <div className="hero-backdrop-type" aria-hidden="true">
            <span>ANEEK</span>
            <span>DAS</span>
          </div>

          <div className="hero-foreground">
            <p className="hero-kicker mono">
              <span>{PERSON.location}</span>
              <span>{PERSON.coords}</span>
            </p>
            <h1 className="hero-title">{PERSON.name}</h1>
            <p className="hero-role">
              {PERSON.title} — {PERSON.disciplines.join(' · ')}
            </p>

            <div className="hero-actions">
              <a href="#work" className="btn-primary">
                Enter 3D Exhibits ↓
              </a>
              <a href="#archive" className="btn-secondary">
                All Projects &amp; GitHub
              </a>
            </div>
          </div>

          <div className="scroll-cue" aria-hidden="true">
            <span>Scroll to explore</span>
            <span className="scroll-cue__line" />
          </div>
        </section>

        {/* ACT 2: IDENTITY */}
        <section id="about" className="panel-section about-section" data-act="about">
          <p className="location-banner" aria-hidden="true">
            BASED IN <strong>BENGALURU</strong>
          </p>

          <div className="bracket-card about-card">
            <p className="eyebrow">
              <span>Engineering Identity</span>
              <span className="mono">{PERSON.education.years}</span>
            </p>
            <p className="about-lead">
              I engineer fail-closed AI agent infrastructure, chaos-testing harnesses for human
              oversight, and C++20 / WebAssembly runtime systems.
            </p>
            <p className="about-body">
              Currently pursuing an {PERSON.education.degree} at{' '}
              {PERSON.education.school}. My builds span MCP security gateways (MCP Guard),
              human-oversight canary injection (Fire Drill), FalkorDB multi-agent climate graphs
              (Cascade Sentinel), bilingual hydrological nowcasting (ThirstCast), GRPO RL
              environments, and upstream merged PRs in HPX and WasmEdge.
            </p>
          </div>
        </section>

        {/* ACT 3: LIVE GITHUB CONTRIBUTIONS */}
        <GitHubTelemetry />

        {/* ACT 4: SKILLS & CREDENTIALS */}
        <SkillsSection />

        {/* ACT 5: INTERLUDE */}
        <section id="welcome" className="interlude-section" data-act="interlude">
          <div className="interlude-inner">
            <p className="interlude-kicker mono">ACT II · SIGNAL CORRIDOR</p>
            <h2 className="interlude-title">
              <span>WELCOME TO</span>
              <span className="interlude-accent">MY WORKS</span>
            </h2>
            <p className="interlude-sub">
              Scroll through the 3D gallery corridor and click any holographic screen—or inspect
              every project directly below.
            </p>
          </div>
        </section>

        {/* ACT 6: 3D CORRIDOR SCROLL STAGE */}
        <section id="work" className="corridor-section" data-act="corridor" aria-label="3D Project Corridor">
          <div className="corridor-sticky-note">
            <span className="mono">INTERACTIVE 3D CORRIDOR · CLICK ANY SCREEN TO INSPECT</span>
          </div>
        </section>

        {/* ACT 7: FULL ARCHIVE & OPEN SOURCE */}
        <ArchiveSection onInspectExhibit={(id) => setSelectedProjectId(id)} />

        {/* ACT 8: FOOTER */}
        <Footer />
      </main>

      {!recruiter && <CorridorHud onOpenExhibit={(id) => setSelectedProjectId(id)} />}

      <ProjectModal
        projectId={selectedProjectId}
        onClose={() => setSelectedProjectId(null)}
      />
    </>
  )
}
