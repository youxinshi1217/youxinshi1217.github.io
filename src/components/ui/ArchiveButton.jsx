// ArchiveButton —— 档案系轻量行动入口基础组件（Phase 2-A-4）
// 定位：Base UI，单一核心形态（描边按钮链接）；不包含 variant/size/active/className/margin/箭头
// 接口：children + href；href 存在渲染 <a>，否则渲染 <button type="button">
// 视觉：border-hairline 描边 + rounded-[10px] + text-ink + transition-colors + hover 变松木绿

const baseClasses =
  'inline-flex items-center gap-1 rounded-[10px] border border-hairline px-4 py-2 text-sm text-ink transition-colors hover:border-pine hover:text-pine'

export default function ArchiveButton({ children, href }) {
  if (href) {
    return (
      <a href={href} className={baseClasses}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={baseClasses}>
      {children}
    </button>
  )
}