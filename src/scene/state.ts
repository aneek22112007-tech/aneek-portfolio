export type ActId =
  | 'hero'
  | 'about'
  | 'github'
  | 'skills'
  | 'interlude'
  | 'corridor'
  | 'archive'
  | 'contact'

export interface SceneState {
  act: ActId
  scrollProgress: number
  corridorProgress: number
  activeExhibit: number
  hoveredExhibit: number | null
  pointerX: number
  pointerY: number
  quality: 0 | 1
  reduced: boolean
  isMobile: boolean
}

export const sceneState: SceneState = {
  act: 'hero',
  scrollProgress: 0,
  corridorProgress: 0,
  activeExhibit: 0,
  hoveredExhibit: null,
  pointerX: 0,
  pointerY: 0,
  quality: 1,
  reduced: false,
  isMobile: false,
}

const listeners = new Set<() => void>()

export function notifyScene() {
  listeners.forEach((fn) => fn())
}

export function subscribeScene(fn: () => void): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
