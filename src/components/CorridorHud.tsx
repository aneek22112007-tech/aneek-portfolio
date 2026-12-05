import { useEffect, useState } from 'react'
import { EXHIBITS } from '../data/portfolioData'
import { sceneState, subscribeScene } from '../scene/state'

interface CorridorHudProps {
  onOpenExhibit: (id: string) => void
}

export function CorridorHud({ onOpenExhibit }: CorridorHudProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [inCorridor, setInCorridor] = useState(false)

  useEffect(() => {
    const sync = () => {
      setActiveIndex(sceneState.activeExhibit)
      setHoveredIndex(sceneState.hoveredExhibit)
      setInCorridor(sceneState.act === 'corridor')
    }
    sync()
    return subscribeScene(sync)
  }, [])

  const displayIdx = hoveredIndex ?? activeIndex
  const exhibit = EXHIBITS[displayIdx] ?? EXHIBITS[0]

  const jumpToExhibit = (idx: number) => {
    const workEl = document.getElementById('work')
    if (!workEl) return
    const rect = workEl.getBoundingClientRect()
    const top = window.scrollY + rect.top
    const span = Math.max(workEl.offsetHeight - window.innerHeight, 1)
    const targetY = top + (idx / Math.max(EXHIBITS.length - 1, 1)) * span
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }

  return (
    <div
      className={`corridor-hud${inCorridor ? ' corridor-hud--visible' : ''}`}
      aria-hidden={!inCorridor}
    >
      <div className="corridor-hud__meta">
        <span className="mono" style={{ color: exhibit.accent }}>
          {exhibit.index} / 0{EXHIBITS.length}
        </span>
        <strong>{exhibit.title}</strong>
        <span className="corridor-hud__sub">{exhibit.subtitle}</span>
      </div>

      <div className="corridor-hud__dots" role="group" aria-label="Jump to 3D exhibit">
        {EXHIBITS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`corridor-dot${idx === displayIdx ? ' corridor-dot--active' : ''}`}
            aria-label={`Focus ${item.title}`}
            tabIndex={inCorridor ? 0 : -1}
            onClick={() => jumpToExhibit(idx)}
          />
        ))}
      </div>

      <button
        type="button"
        className="corridor-hud__open"
        tabIndex={inCorridor ? 0 : -1}
        onClick={() => onOpenExhibit(exhibit.id)}
      >
        Inspect Case ↗
      </button>
    </div>
  )
}
