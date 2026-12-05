import { useEffect, useState } from 'react'

interface LoaderProps {
  skipImmediate: boolean
  onDone: () => void
}

export function Loader({ skipImmediate, onDone }: LoaderProps) {
  const [progress, setProgress] = useState(skipImmediate ? 100 : 12)
  const [fading, setFading] = useState(false)
  const [removed, setRemoved] = useState(skipImmediate)

  useEffect(() => {
    if (skipImmediate) {
      onDone()
      return
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setRemoved(true)
      onDone()
      return
    }

    let raf = 0
    const start = performance.now()
    const duration = 720 // fast < 1s intro curtain

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setProgress(Math.round(12 + eased * 88))
      if (t < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        setFading(true)
        onDone()
      }
    }
    raf = requestAnimationFrame(tick)

    const removeTimer = window.setTimeout(() => setRemoved(true), duration + 480)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(removeTimer)
    }
  }, [skipImmediate, onDone])

  if (removed) return null

  const dismiss = () => {
    setProgress(100)
    setFading(true)
    onDone()
    window.setTimeout(() => setRemoved(true), 320)
  }

  return (
    <div
      className={`intro-curtain${fading ? ' intro-curtain--hide' : ''}`}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="intro-lines" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className="intro-line"
            style={{ animationDelay: `${(i % 5) * 0.14}s` }}
          />
        ))}
      </div>
      <div className="intro-inner">
        <p className="intro-kicker">BENGALURU · AI &amp; AGENTIC SYSTEMS</p>
        <p className="intro-name">ANEEK DAS</p>
        <div className="intro-progress">
          <div className="intro-bar">
            <div className="intro-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="intro-pct">{progress}%</span>
        </div>
        <button type="button" className="intro-skip" onClick={dismiss}>
          Enter now
        </button>
      </div>
    </div>
  )
}
