import { motion, useReducedMotion } from 'framer-motion'
import TitleBadge from './TitleBadge'

// SectionHeader —— 档案系区块页眉基础组件（Phase 2-A-3）
// 定位：Base UI，不认识任何业务数据；只负责 eyebrow/title/subtitle 三段式页眉的结构与排版
// 接口：eyebrow?（可选）/ title（必填）/ subtitle?（可选），数据由各 section 传入
// 注意：当 eyebrow 与 title 文字相同时，为避免重复背景块，eyebrow 不渲染
// 动画：内置在组件内并收敛统一（淡入 0→1、y 12→0、once、amount 0.5、duration 0.5、useReducedMotion 支持）

const ease = [0.22, 0.61, 0.36, 1]

export default function SectionHeader({ eyebrow, title, subtitle }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.header
      initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.5, ease }}
    >
      {eyebrow && eyebrow !== title && (
        <div className="mb-4">
          <TitleBadge as="span" level="eyebrow">{eyebrow}</TitleBadge>
        </div>
      )}
      {/* 标题视差改用「作用域限幅」而非 data-speed 属性：
          data-speed 默认 effectsPadding=0，漂移贯穿整个视口穿越、幅度≈±39px 会遮挡上下方文字；
          改由 SmoothScroll 用 .sec-title-fx 统一注册 smoother.effects(..., { speed: 0.98, effectsPadding: 300 })，
          把漂移限制在临近屏幕边缘的窄带内、中央保持自然位置（≈±4~14px，随视口高）；
          下方留白已加宽（eyebrow mb-4=16px / subtitle mt-5=20px）始终大于漂移幅度，不再遮挡上下方文字。
          外层 div 无动画、承载视差；h2 内部 hover 缩放照常。 */}
      <div className="sec-title-fx">
        <TitleBadge as="h2" level="h2">{title}</TitleBadge>
      </div>
      {subtitle && (
        <p className="mt-5 max-w-[600px] text-base text-ink-soft">{subtitle}</p>
      )}
    </motion.header>
  )
}