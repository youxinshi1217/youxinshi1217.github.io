// SmoothScroll —— ScrollSmoother 接入层（唯一初始化入口）
// 结构约定（GSAP 官方）：
//   <div id="smooth-wrapper">          ← 本组件渲染，position:fixed 由 ScrollSmoother 接管
//     <div id="smooth-content">        ← 仅此处放「需要随滚动平滑移动」的内容
//       ...所有 section...
//   </div>
//   <!-- position:fixed 的元素（背景/导航/调参面板/lightbox）必须放在 wrapper 之外 -->
//
// 关键点：
//  - prefers-reduced-motion 时完全跳过 ScrollSmoother，退回原生滚动（沿用站点减弱动效规范）。
//  - React 19 StrictMode 下 effect 会双调用，用 ScrollSmoother.get() 守卫 + 卸载 kill 兜底。
//  - wrapper 显式 z-index:1：背景层 AmbientBackground 是 z-index:0 的 fixed，若不显式抬升 wrapper，
//    CSS 绘制顺序会让背景盖住内容（fixed 包含块陷阱）。
import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { setSmoother } from '../lib/smoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

export default function SmoothScroll({ children }) {
  useEffect(() => {
    // 减弱动效：不创建 ScrollSmoother，直接使用浏览器原生滚动
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    // 守卫：避免 StrictMode 双调用导致「ScrollSmoother 已存在」警告
    if (ScrollSmoother.get()) return

    const instance = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1, // 追上原生滚动所需的秒数
      effects: true, // 自动识别 data-speed / data-lag
      smoothTouch: 0.1, // 触屏轻微平滑
      normalizeScroll: false, // 不开启，避开 iOS 地址栏伸缩坑
    })
    setSmoother(instance)

    // 标题视差作用域限幅：把 .sec-title-fx 用 JS API 注册（绕过 data-speed 的全局自动扫描）。
    // speed=0.98（偏移系数仅 0.02）+ effectsPadding=300：幅度≈±4~14px（随视口高），
    // 标题仅在临近屏幕边缘的窄带内漂移、视口中央保持自然位置，且下方留白已加宽到 16/20px，始终大于漂移幅度，不再遮挡上下方文字。
    instance.effects('.sec-title-fx', { speed: 0.98, effectsPadding: 300 })

    // Web 字体常经 font-display:swap 异步加载，可能在 window "load" 之后才就绪；
    // ScrollTrigger 已在 "load" 时自动 refresh（覆盖图片等），但字体位移会让各 effect 起止点轻微失准，
    // 故显式等 fonts.ready 后再刷新一次，校正 .sec-title-fx / auto / clamp 等 effect 的位置。
    // 用 ScrollSmoother.get() === instance 守卫，避免 StrictMode 双调用/卸载后对已销毁实例误刷新。
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (ScrollSmoother.get() === instance) ScrollTrigger.refresh()
      })
    }

    return () => {
      instance.kill()
      setSmoother(null)
    }
  }, [])

  return (
    <div id="smooth-wrapper" style={{ zIndex: 1 }}>
      <div id="smooth-content">{children}</div>
    </div>
  )
}
