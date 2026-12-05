import type { SceneMode } from '../content'

export const sceneState = {
  mode: 'iris' as SceneMode,
  chapter: 'hero',
  reduced: false,
  quality: 1,
}

const listeners = new Set<() => void>()

export function subscribeScene(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setScene(mode: SceneMode, chapter: string) {
  if (sceneState.mode === mode && sceneState.chapter === chapter) return false
  sceneState.mode = mode
  sceneState.chapter = chapter
  document.documentElement.dataset.scene = mode
  listeners.forEach((listener) => listener())
  return true
}
