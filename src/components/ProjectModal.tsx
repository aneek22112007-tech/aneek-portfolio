import { useEffect, useMemo, useRef } from 'react'
import { EXHIBITS } from '../data/portfolioData'
import { renderExhibitCanvas } from '../scene/textures'

interface ProjectModalProps {
  projectId: string | null
  onClose: () => void
}

export function ProjectModal({ projectId, onClose }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const exhibit = useMemo(
    () => (projectId ? EXHIBITS.find((e) => e.id === projectId) ?? null : null),
    [projectId],
  )

  const previewUrl = useMemo(() => {
    if (!exhibit || typeof document === 'undefined') return ''
    return renderExhibitCanvas(exhibit).toDataURL('image/png')
  }, [exhibit])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (exhibit && !dialog.open) {
      dialog.showModal()
    } else if (!exhibit && dialog.open) {
      dialog.close()
    }
  }, [exhibit])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onDialogClose = () => {
      if (projectId !== null) onClose()
    }
    dialog.addEventListener('close', onDialogClose)

    // Light-dismiss fallback when closedby="any" is unsupported
    let pressedOutside = false
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e)
    }
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close()
    }

    const supportsClosedBy = 'closedBy' in HTMLDialogElement.prototype
    if (!supportsClosedBy) {
      dialog.addEventListener('pointerdown', onDown)
      dialog.addEventListener('pointerup', onUp)
    }

    return () => {
      dialog.removeEventListener('close', onDialogClose)
      if (!supportsClosedBy) {
        dialog.removeEventListener('pointerdown', onDown)
        dialog.removeEventListener('pointerup', onUp)
      }
    }
  }, [projectId, onClose])

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby={exhibit ? 'project-modal-title' : undefined}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {exhibit && (
        <article className="project-modal-body">
          <div className="project-modal-top">
            <span className="mono" style={{ color: exhibit.accent }}>
              EXHIBIT {exhibit.index} · {exhibit.meta}
            </span>
            <button
              type="button"
              className="project-modal-close"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close project details"
              autoFocus
            >
              ✕
            </button>
          </div>

          {previewUrl && (
            <div className="project-modal-hero">
              <img
                src={previewUrl}
                alt={`${exhibit.title} architectural schematic`}
                width={960}
                height={600}
              />
            </div>
          )}

          <div className="project-modal-content">
            <h1 id="project-modal-title">{exhibit.title}</h1>
            <p className="project-modal-subtitle">{exhibit.subtitle}</p>
            <p className="project-modal-impact">{exhibit.impact}</p>

            {exhibit.metric && (
              <div className="project-modal-metric">
                <strong style={{ color: exhibit.accent }}>{exhibit.metric.value}</strong>
                <span>{exhibit.metric.label}</span>
              </div>
            )}

            <h2>Engineering Highlights</h2>
            <ul className="project-modal-list">
              {exhibit.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <div className="project-modal-tags">
              {exhibit.stack.map((tag) => (
                <span key={tag} className="stack-pill">
                  {tag}
                </span>
              ))}
            </div>

            <div className="project-modal-actions">
              {exhibit.live && (
                <a className="btn-primary" href={exhibit.live} target="_blank" rel="noreferrer">
                  Open Live App ↗
                </a>
              )}
              {exhibit.repo && (
                <a className="btn-secondary" href={exhibit.repo} target="_blank" rel="noreferrer">
                  View Repository ↗
                </a>
              )}
            </div>
          </div>
        </article>
      )}
    </dialog>
  )
}
