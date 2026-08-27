// ArchiveCard —— 档案系基础视觉容器（Phase 2-A-1）
// 定位：纯 UI 容器，不承载任何业务逻辑；供 ProjectCard/CapabilityCard/ResponseCard/DirectionCard 复用
// 视觉：暖纸底上的白卡（bg-surface）+ hairline 细边框 + 轻微圆角 + 内置内边距
// P0 增强：新增可选 interactive 变体（hover 抬升 + 描边转 pine + 极淡暖灰阴影）；默认仍保持克制静态

const baseClasses = 'rounded-[10px] border border-hairline bg-surface p-6 md:p-8'

const staticClasses = 'transition-colors'

const interactiveClasses = 'archive-card-interactive transition-all duration-300'

export default function ArchiveCard({ children, className, interactive = false }) {
  const cls = [
    baseClasses,
    interactive ? interactiveClasses : staticClasses,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return <article className={cls}>{children}</article>
}