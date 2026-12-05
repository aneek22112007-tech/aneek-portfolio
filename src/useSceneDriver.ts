import { useEffect, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EXHIBITS } from './data/portfolioData'
import { notifyScene, sceneState, type ActId } from './scene/state'

gsap.registerPlugin(ScrollTrigger)

export function useSceneDriver(active: boolean, paused: boolean): boolean {
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )

  useEffect(() => {
    const onVis = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncPrefs = () => {
      sceneState.reduced = media.matches
      sceneState.isMobile = window.innerWidth < 820
      notifyScene()
    }
    syncPrefs()
    media.addEventListener('change', syncPrefs)
    window.addEventListener('resize', syncPrefs)
    return () => {
      media.removeEventListener('change', syncPrefs)
      window.removeEventListener('resize', syncPrefs)
    }
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (sceneState.reduced) return
      sceneState.pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1
      sceneState.pointerY = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    if (!active) return

    const useSmooth = !sceneState.reduced
    const lenis = useSmooth
      ? new Lenis({
          duration: 1.05,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          smoothWheel: true,
          wheelMultiplier: 1.05,
          touchMultiplier: 1.6,
        })
      : null

    let rafCb: ((time: number) => void) | null = null
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      rafCb = (time: number) => {
        lenis.raf(time * 1000)
      }
      gsap.ticker.add(rafCb)
      gsap.ticker.lagSmoothing(0)
    }

    if (paused && lenis) {
      lenis.stop()
    }

    const globalTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        sceneState.scrollProgress = self.progress
      },
    })

    const corridorEl = document.getElementById('work')
    const corridorTrigger = corridorEl
      ? ScrollTrigger.create({
          trigger: corridorEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            sceneState.corridorProgress = self.progress
            const idx = Math.min(
              EXHIBITS.length - 1,
              Math.max(0, Math.floor(self.progress * EXHIBITS.length)),
            )
            if (sceneState.activeExhibit !== idx) {
              sceneState.activeExhibit = idx
              notifyScene()
            }
          },
        })
      : null

    const actTriggers: ScrollTrigger[] = []
    document.querySelectorAll<HTMLElement>('[data-act]').forEach((el) => {
      const act = el.dataset.act as ActId | undefined
      if (!act) return
      actTriggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => {
            sceneState.act = act
            notifyScene()
          },
          onEnterBack: () => {
            sceneState.act = act
            notifyScene()
          },
        }),
      )
    })

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 120)

    return () => {
      window.clearTimeout(refreshId)
      globalTrigger.kill()
      corridorTrigger?.kill()
      actTriggers.forEach((t) => t.kill())
      if (rafCb) gsap.ticker.remove(rafCb)
      lenis?.destroy()
    }
  }, [active, paused])

  return active && visible && !paused
}
