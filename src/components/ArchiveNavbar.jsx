import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { scrollToTarget } from '../lib/smoother'
import {
  site,
  journey,
  capability,
  works,
  learningRecords,
  aiDesk,
  futureVision,
  contact,
} from '../data/site'
import './CardNav.css'

// ArchiveNavbar —— 混合式卡片导航（原生滚动监听 + CSS 过渡，避免首屏加载动画库）
const HOVER_OPEN_DELAY = 500
const HOVER_CLOSE_DELAY = 600

const MODULES = [
  { id: 'journey', label: '成长轨迹', subtitle: journey.subtitle, target: '#journey' },
  { id: 'capability', label: '能力地图', subtitle: capability.subtitle, target: '#capability' },
  { id: 'works', label: '实践项目', subtitle: works.subtitle, target: '#works' },
  { id: 'learning-records', label: '学习记录', subtitle: learningRecords.subtitle, target: '#learning-records' },
  { id: 'ai-desk', label: 'AI 探索台', subtitle: aiDesk.eyebrow, target: '#ai-desk' },
  { id: 'future', label: '未来方向', subtitle: futureVision.intro, target: '#future' },
  { id: 'contact', label: '联系', subtitle: contact.intro, target: '#contact' },
]

export default function ArchiveNavbar() {
  const [activeId, setActiveId] = useState(null)
  const [open, setOpen] = useState(false)
  const [cardsMounted, setCardsMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [panelHeight, setPanelHeight] = useState(0)

  const navRef = useRef(null)
  const contentRef = useRef(null)
  const progressRef = useRef(null)
  const hoverOpenTimer = useRef(null)
  const hoverCloseTimer = useRef(null)
  const closeTimer = useRef(null)
  const rafRef = useRef(0)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current) return
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0
        const y = window.scrollY || window.pageYOffset || 0
        setScrolled(y > 8)
        const max = document.documentElement.scrollHeight - window.innerHeight
        const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id)
        }
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    const observed = new WeakSet()
    const observeSections = () => {
      MODULES.forEach(({ id }) => {
        const el = document.getElementById(id)
        if (el && !observed.has(el)) {
          observed.add(el)
          observer.observe(el)
        }
      })
    }
    observeSections()
    const mo = new MutationObserver(observeSections)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      observer.disconnect()
    }
  }, [])

  useLayoutEffect(() => {
    if (!open || !cardsMounted || !contentRef.current) return
    const measure = () => setPanelHeight(contentRef.current.scrollHeight + 16)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [open, cardsMounted])

  const prefersReduced = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const canHover = () =>
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

  const openMenu = () => {
    if (open) return
    clearTimeout(closeTimer.current)
    setCardsMounted(true)
    setOpen(true)
  }

  const closeMenu = () => {
    if (!open) return
    setOpen(false)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setCardsMounted(false), prefersReduced() ? 0 : 420)
  }

  const toggleMenu = () => {
    clearTimeout(hoverOpenTimer.current)
    clearTimeout(hoverCloseTimer.current)
    if (open) closeMenu()
    else openMenu()
  }

  const goTo = (target) => {
    clearTimeout(hoverOpenTimer.current)
    clearTimeout(hoverCloseTimer.current)
    scrollToTarget(target, true)
    closeMenu()
  }

  const scrollTop = () => scrollToTarget(0, true)

  return (
    <nav
      ref={navRef}
      className={`navbar-glass fixed top-0 left-0 w-full z-50 bg-transparent pt-[env(safe-area-inset-top)] ${
        scrolled ? 'scrolled nav-settle' : ''
      }`}
      onMouseEnter={() => {
        if (!canHover()) return
        clearTimeout(hoverCloseTimer.current)
        if (!open) hoverOpenTimer.current = setTimeout(openMenu, HOVER_OPEN_DELAY)
      }}
      onMouseLeave={() => {
        if (!canHover()) return
        clearTimeout(hoverOpenTimer.current)
        if (open) hoverCloseTimer.current = setTimeout(closeMenu, HOVER_CLOSE_DELAY)
      }}
    >
      <div
        aria-hidden="true"
        className="navbar-glass-overlay pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundColor: 'rgba(26, 23, 19, 0.4)',
          backdropFilter: reduceMotion ? 'none' : 'blur(12px)',
          WebkitBackdropFilter: reduceMotion ? 'none' : 'blur(12px)',
        }}
      />

      <div
        ref={progressRef}
        className="absolute bottom-0 left-0 right-0 z-10 h-[2px] origin-left bg-gradient-to-r from-pine to-clay"
        style={{ transform: 'scaleX(0)' }}
      />

      <div className="relative z-10 mx-auto flex max-w-(--content-max) items-center justify-between px-5 py-3">
        <button
          type="button"
          onClick={scrollTop}
          className="flex items-baseline gap-2 text-left"
        >
          <span className="font-serif-cn text-base font-bold text-ink">
            {site.name}
          </span>
          <span className="hidden text-xs text-ink-soft sm:inline">
            AI × IoT 成长档案
          </span>
        </button>

        <button
          type="button"
          aria-label={open ? '关闭菜单' : '展开菜单'}
          aria-expanded={open}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5"
          onClick={toggleMenu}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              toggleMenu()
            }
          }}
        >
          <span
            className={`h-px w-5 bg-ink transition-transform duration-300 ${
              open ? 'translate-y-[3.5px] rotate-45' : ''
            }`}
          />
          <span
            className={`h-px w-5 bg-ink transition-transform duration-300 ${
              open ? '-translate-y-[3.5px] -rotate-45' : ''
            }`}
          />
        </button>
      </div>

      <div
        className={`card-nav-panel ${open ? 'open' : ''}`}
        style={{ height: open ? `${panelHeight}px` : 0 }}
        aria-hidden={!open}
      >
        {cardsMounted && (
          <div className="card-nav-content" ref={contentRef}>
            {MODULES.map((m, idx) => (
              <a
                key={m.id}
                href={m.target}
                style={{ '--i': idx }}
                onClick={(e) => {
                  e.preventDefault()
                  goTo(m.target)
                }}
                aria-current={activeId === m.id ? 'true' : undefined}
                className={`nav-card ${activeId === m.id ? 'is-active' : ''}`}
              >
                <ArrowUpRight className="nav-card-arrow" aria-hidden="true" />
                <span className="nav-card-label">{m.label}</span>
                <span className="nav-card-sub">{m.subtitle}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
