import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion'
import { gsap } from 'gsap'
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

// ArchiveNavbar —— 混合式卡片导航（基于 React Bits CardNav 效果移植）
// 顶栏：fixed 毛玻璃 / 品牌区(点击回顶) + 阅读进度条(framer-motion) + 当前段高亮(IntersectionObserver)
//       滚动渐变毛玻璃：Framer Motion useScroll+useTransform 把滚动 0~80px 映射为
//       背景不透明度 0→1、模糊 0→12px（声明式平滑）；GSAP 在 .scrolled 时给导航栏极轻 y 落座。
// 菜单：汉堡(两线→X) → GSAP 把浮层 height 0→内容高展开，露出 7 张模块卡（stagger 0.08 入场）
// 视觉：暗色暖调 token 重着色（见 CardNav.css），交互手感保真模板

const EASE = 'power3.out'

// 悬停意图触发参数（需求：指到导航栏停留 0.5 秒自动展开；离开整个导航区 0.6 秒后自动收起）
const HOVER_OPEN_DELAY = 500 // 进入顶栏后停留满 0.5s 才展开，过滤鼠标快速划过
const HOVER_CLOSE_DELAY = 600 // 离开「顶栏 + 浮层卡片」整个区域后，宽限 0.6s 再收起

// 本站 7 个真实模块锚点 → 卡片（副文案取自 site.js 各 section，不新建内容）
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
  const [hamburgerOpen, setHamburgerOpen] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()

  const panelRef = useRef(null)
  const cardsRef = useRef([])
  const tlRef = useRef(null)
  const hoverOpenTimer = useRef(null) // 悬停自动展开的延时计时器
  const hoverCloseTimer = useRef(null) // 悬停自动收起的延时计时器
  const navRef = useRef(null) // 导航栏根节点（GSAP 落座位移用）
  const settleTween = useRef(null) // GSAP 落座 tween 实例（卸载时清理）

  // 是否启用减弱动效（Framer Motion / GSAP 需显式遵守）
  const reduceMotion = useReducedMotion()

  // 长条始终毛玻璃（用户确认）：与悬停面板一致，长条恒定 40% 半透明 + 12px 模糊，
  // 不再随滚动"顶部实心→下滑渐变"。区间两端同值 → useTransform 自动 clamp，全程恒定。
  // 减弱动效：模糊归零（去模糊，但保留半透明）；不透明度恒 0.4。
  const navBgOpacity = useTransform(scrollY, [0, 1], [0.4, 0.4])
  const navBlur = useTransform(scrollY, [0, 1], [reduceMotion ? 0 : 12, reduceMotion ? 0 : 12])
  const glassBg = useMotionTemplate`rgba(26, 23, 19, ${navBgOpacity})`
  const glassFilter = useMotionTemplate`blur(${navBlur}px)`

  // .scrolled 状态：滚动 > 8px 时给导航栏加描边/阴影（静态增强）
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8))

  // 当前浏览段落高亮：用 IntersectionObserver 观察 7 个 section
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        }
      },
      // 顶部预留 sticky header（约72px）高度感知
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    )
    MODULES.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  // 是否启用减弱动效（GSAP 不自动遵守，需显式降级）
  const prefersReduced = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // 是否具备悬停能力（触屏 / 无精确指针设备不触发悬停逻辑，保持点汉堡展开）
  const canHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // GSAP「稳稳落座」：进入 scrolled 时给导航栏一个极轻的 y 位移归位（仅非减弱动效）
  // 动画仅用 transform，不触发布局重排；卸载时清理实例防内存泄漏
  useEffect(() => {
    if (reduceMotion || !navRef.current) return
    settleTween.current?.kill()
    if (scrolled) {
      settleTween.current = gsap.fromTo(
        navRef.current,
        { y: -6 },
        { y: 0, duration: 0.45, ease: 'power2.out' }
      )
    }
    return () => settleTween.current?.kill()
  }, [scrolled, reduceMotion])

  // 浮层展开目标高度 = 卡片容器自然高度 + 少量内边距（面板 height:0 裁剪不影响 scrollHeight 测量）
  const calculateHeight = () => {
    const panelEl = panelRef.current
    if (!panelEl) return 360
    const contentEl = panelEl.querySelector('.card-nav-content')
    if (!contentEl) return 360
    return contentEl.scrollHeight + 16
  }

  const createTimeline = () => {
    const panelEl = panelRef.current
    if (!panelEl) return null

    const reduced = prefersReduced()
    const dur = reduced ? 0 : 0.4

    gsap.set(panelEl, { height: 0, overflow: 'hidden' })
    gsap.set(cardsRef.current, { y: 50, opacity: 0 })

    const tl = gsap.timeline({ paused: true })

    tl.to(panelEl, { height: calculateHeight, duration: dur, ease: EASE })
    tl.to(
      cardsRef.current,
      {
        y: 0,
        opacity: 1,
        duration: dur,
        ease: EASE,
        stagger: reduced ? 0 : 0.08,
      },
      '-=0.1'
    )

    return tl
  }

  // 初始化时间线（MODULES 静态，仅挂载时创建一次）
  useLayoutEffect(() => {
    const tl = createTimeline()
    tlRef.current = tl

    return () => {
      tl?.kill()
      tlRef.current = null
      clearTimeout(hoverOpenTimer.current)
      clearTimeout(hoverCloseTimer.current)
      settleTween.current?.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 视口尺寸变化时重算展开高度（尤其是移动端↔桌面布局切换）
  useLayoutEffect(() => {
    const handleResize = () => {
      if (!tlRef.current) return

      if (open) {
        const newHeight = calculateHeight()
        gsap.set(panelRef.current, { height: newHeight })

        tlRef.current.kill()
        const newTl = createTimeline()
        if (newTl) {
          newTl.progress(1)
          tlRef.current = newTl
        }
      } else {
        tlRef.current.kill()
        const newTl = createTimeline()
        if (newTl) {
          tlRef.current = newTl
        }
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // 展开菜单（点击 / 悬停共用）
  const openMenu = () => {
    const tl = tlRef.current
    if (!tl || open) return
    setHamburgerOpen(true)
    setOpen(true)
    tl.play(0)
  }

  // 收起菜单（点击 / 悬停共用）
  const closeMenu = () => {
    const tl = tlRef.current
    if (!tl || !open) return
    setHamburgerOpen(false)
    tl.eventCallback('onReverseComplete', () => setOpen(false))
    tl.reverse()
  }

  // 汉堡点击：手动 toggle；先清掉任何挂起的悬停计时器，避免与悬停意图打架
  const toggleMenu = () => {
    clearTimeout(hoverOpenTimer.current)
    clearTimeout(hoverCloseTimer.current)
    open ? closeMenu() : openMenu()
  }

  // 点击卡片：平滑滚动到对应 section 并收起菜单
  // 用 smoother.scrollTo（无实例时回退原生），跟平滑滚动一致，避免与 ScrollSmoother 打架
  const goTo = (target) => {
    clearTimeout(hoverOpenTimer.current)
    clearTimeout(hoverCloseTimer.current)
    scrollToTarget(target, true)
    closeMenu()
  }

  // 品牌区回顶（Hero 无独立锚点，直接滚到顶部）
  const scrollTop = () => scrollToTarget(0, true)

  const setCardRef = (i) => (el) => {
    if (el) cardsRef.current[i] = el
  }

  return (
    <motion.nav
      ref={navRef}
      className={`navbar-glass fixed top-0 left-0 w-full z-50 bg-transparent pt-[env(safe-area-inset-top)] ${
        scrolled ? 'scrolled' : ''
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
      {/* 毛玻璃层：滚动渐变底色(实心→40%半透明) + 模糊，置于内容之下（-z-10）；
          仅动画 opacity / backdrop-filter，不触发布局重排 */}
      <motion.div
        aria-hidden="true"
        className="navbar-glass-overlay pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundColor: glassBg,
          backdropFilter: glassFilter,
          WebkitBackdropFilter: glassFilter,
        }}
      />

      {/* 阅读进度条：贴 navbar 底边，跟随滚动 */}
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="absolute bottom-0 left-0 right-0 z-10 h-[2px] origin-left bg-gradient-to-r from-pine to-clay"
      />

      <div className="relative z-10 mx-auto flex max-w-(--content-max) items-center justify-between px-5 py-3">
        {/* 品牌区 */}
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

        {/* 汉堡（CardNav 两线 → X 形变） */}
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
              hamburgerOpen ? 'translate-y-[3.5px] rotate-45' : ''
            }`}
          />
          <span
            className={`h-px w-5 bg-ink transition-transform duration-300 ${
              hamburgerOpen ? '-translate-y-[3.5px] -rotate-45' : ''
            }`}
          />
        </button>
      </div>

      {/* 展开浮层（绝对定位覆盖，GSAP 动画 height），内部为 7 张模块卡 */}
      <div
        ref={panelRef}
        className={`card-nav-panel ${open ? 'open' : ''}`}
        aria-hidden={!open}
      >
        <div className="card-nav-content">
          {MODULES.map((m, idx) => (
            <a
              key={m.id}
              ref={setCardRef(idx)}
              href={m.target}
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
      </div>
    </motion.nav>
  )
}
