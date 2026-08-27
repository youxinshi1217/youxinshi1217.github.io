// TitleBadge —— 小标题文字背景徽章（标题背景优化，2026-08-25）
// 为 eyebrow / h2 / h3 / h4 各级标题提供统一的暗色暖调背景块
// 语义由 as 保证（h2/h3/h4/span），视觉档位由 level 决定
// 背景色取自站点 Design Token；hover 微交互（放大 1.03 + pine 描边浮现）参考 Uiverse 按钮手感

// hover 微放大：对齐参考按钮 0.3s 平滑；motion-safe 自动尊重 reduced-motion
const INTERACTIVE =
  'transition-transform duration-300 ease-out will-change-transform motion-safe:hover:scale-[1.03]'

// hover 描边浮现（还原参考按钮 .button:hover .outline）：outline-style 必须显式 solid 才可见
const OUTLINE = 'motion-safe:hover:outline motion-safe:hover:outline-2 motion-safe:hover:outline-offset-2'

const STYLES = {
  // 眉题：松木绿透明胶囊徽章
  eyebrow: `rounded-full border border-pine/30 bg-pine/10 px-3 py-1 text-xs tracking-wide text-pine ${OUTLINE} motion-safe:hover:outline-pine/40`,
  // 区域大标题：与卡片同材质的 surface 小卡
  h2: `rounded-[10px] border border-hairline bg-surface px-4 py-2 text-[26px] text-ink md:px-5 md:py-2.5 md:text-[30px] ${OUTLINE} motion-safe:hover:outline-pine/50`,
  // 卡片/阶段标题（18px）
  h3: `rounded-lg border border-hairline/70 bg-surface/50 px-3 py-1 text-[18px] font-medium text-ink ${OUTLINE} motion-safe:hover:outline-pine/50`,
  // 项目卡主标题（22px）
  'h3-lg': `rounded-lg border border-hairline/70 bg-surface/50 px-3 py-1 text-[22px] font-medium text-ink ${OUTLINE} motion-safe:hover:outline-pine/50`,
  // 子标题/字段标签：最轻量 hairline 衬底
  h4: `rounded-md border border-hairline/50 bg-hairline/30 px-2 py-0.5 text-xs tracking-wide text-pine ${OUTLINE} motion-safe:hover:outline-pine/50`,
}

export default function TitleBadge({ as: Tag = 'span', level = 'h3', className = '', children }) {
  return (
    <Tag className={`inline-block w-fit ${INTERACTIVE} ${STYLES[level] ?? STYLES.h3} ${className}`}>
      {children}
    </Tag>
  )
}
