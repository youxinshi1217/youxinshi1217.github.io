// SmoothScroll —— ScrollSmoother 接入层（动态加载 gsap，避免阻塞首屏）
import { useEffect } from 'react'
import { setSmoother } from '../lib/smoother'

export default function SmoothScroll({ children }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return
    let cancelled = false
    let instance = null
    let idleId = null

    const init = async () => {
      const [{ gsap }, { ScrollTrigger }, { ScrollSmoother }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/ScrollSmoother'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger, ScrollSmoother)
      if (ScrollSmoother.get()) return

      instance = ScrollSmoother.create({
        wrapper: '#smooth-wrapper',
        content: '#smooth-content',
        smooth: 1,
        effects: true,
        smoothTouch: 0.1,
        normalizeScroll: false,
      })
      setSmoother(instance)
      instance.effects('.sec-title-fx', { speed: 0.98, effectsPadding: 300 })
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (!cancelled && ScrollSmoother.get() === instance) ScrollTrigger.refresh()
        })
      }
    }

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(init, { timeout: 1200 })
    } else {
      idleId = setTimeout(init, 400)
    }

    return () => {
      cancelled = true
      if ('cancelIdleCallback' in window && typeof idleId === 'number') window.cancelIdleCallback(idleId)
      else clearTimeout(idleId)
      if (instance) {
        instance.kill()
        setSmoother(null)
      }
    }
  }, [])

  return (
    <div id="smooth-wrapper" style={{ zIndex: 1 }}>
      <div id="smooth-content">{children}</div>
    </div>
  )
}
