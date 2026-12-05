import { useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { SceneMode } from './content'
import { sceneState, setScene } from './scene/state'

gsap.registerPlugin(ScrollTrigger)

export function useSceneDriver(enabled: boolean) {
  const [live, setLive] = useState(true)

  useLayoutEffect(() => {
    sceneState.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sceneState.quality = window.matchMedia('(max-width: 800px)').matches ? 0 : 1
    document.documentElement.dataset.scene = sceneState.mode

    if (!enabled) return

    let apply = () => {}
    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('[data-scene]')
      apply = () => {
        const fromBottom = document.documentElement.scrollHeight - window.scrollY - window.innerHeight
        const mark = fromBottom < 24 ? window.innerHeight * 0.72 : window.innerHeight * 0.36
        let current = sections[0]
        for (const el of sections) {
          if (el.getBoundingClientRect().top <= mark + 1) current = el
        }
        if (!current) return
        const mode = (current.dataset.scene ?? 'idle') as SceneMode
        const chapter = current.dataset.chapter ?? ''
        const changed = setScene(mode, chapter)
        if (changed) setLive(mode !== 'idle')
      }
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: apply,
        onRefresh: apply,
      })
      window.addEventListener('scroll', apply, { passive: true })
      apply()
    })

    const refresh = () => ScrollTrigger.refresh()
    refresh()
    document.fonts?.ready.then(refresh)

    return () => {
      window.removeEventListener('scroll', apply)
      ctx.revert()
    }
  }, [enabled])

  return live
}
