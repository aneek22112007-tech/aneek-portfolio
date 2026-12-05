import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Nav } from './components/Nav'
import { Chapters } from './components/Chapters'
import { useSceneDriver } from './useSceneDriver'

const Scene = lazy(() => import('./scene/Scene').then((mod) => ({ default: mod.Scene })))

const STORAGE_KEY = 'aneek-portfolio-view'

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

function readView() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'recruiter'
  } catch {
    return false
  }
}

export function App() {
  const [recruiter, setRecruiter] = useState(readView)
  const live = useSceneDriver(!recruiter)

  useEffect(() => {
    const boot = document.getElementById('boot')
    if (!boot) return
    boot.classList.add('boot-hide')
    const timer = window.setTimeout(() => boot.remove(), 500)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.view = recruiter ? 'recruiter' : 'scene'
    try {
      localStorage.setItem(STORAGE_KEY, recruiter ? 'recruiter' : 'scene')
    } catch {
      /* storage can be blocked */
    }
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [recruiter])

  return (
    <>
      <a className="skip" href="#mcp-guard">
        Skip to work
      </a>
      <Nav recruiter={recruiter} onToggle={() => setRecruiter((value) => !value)} />
      {!recruiter && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Scene live={live} />
          </Suspense>
        </SceneBoundary>
      )}
      <Chapters />
    </>
  )
}
