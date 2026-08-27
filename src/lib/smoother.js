// smoother.js —— ScrollSmoother 单例 + 平滑跳转辅助
// 用途：
//   1. 让 ArchiveNavbar 等「跳转锚点」用更平滑的 smoother.scrollTo 代替原生 scrollIntoView，
//      从而跟平滑滚动一致（否则会和 ScrollSmoother 打架）。
//   2. 当 reduced-motion 跳过了 ScrollSmoother（未创建实例）时，自动回退到浏览器原生滚动。
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

let smoother = null

export function setSmoother(instance) {
  smoother = instance
}

export function getSmoother() {
  return smoother
}

// target: CSS 选择器字符串 / 元素 / 数字(像素)
// smooth: 是否平滑滚动
export function scrollToTarget(target, smooth = true) {
  if (smoother) {
    smoother.scrollTo(target, smooth)
    return
  }
  // 回退：原生滚动（reduced-motion 或未初始化时）
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: smooth ? 'smooth' : 'auto' })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (el && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' })
  }
}
