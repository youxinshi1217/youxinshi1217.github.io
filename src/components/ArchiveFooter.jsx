import { site } from '../data/site'

// ArchiveFooter —— 成长档案底部署名区（Phase 1-C-9-B）
// 定稿：身份收尾 + 简短说明 + 少量入口 + 版权信息
// 视觉：暖纸色 + hairline 顶部分隔线 + 墨色文字 + 松木绿 hover；无玻璃拟态/深蓝/渐变/发光/粒子/复杂动画

const FOOTER_LINKS = [
  { id: 'journey', label: '成长轨迹' },
  { id: 'works', label: '实践项目' },
  { id: 'ai-desk', label: 'AI 探索台' },
  { id: 'contact', label: '联系' },
]

export default function ArchiveFooter() {
  return (
    <footer className="mt-(--section-pad-top) border-t border-hairline bg-canvas">
      <div className="mx-auto max-w-(--content-max) px-5 py-10">
        {/* 身份收尾 */}
        <div className="flex flex-col items-start gap-1">
          <span className="font-serif-cn text-lg font-bold text-ink">
            {site.name}
          </span>
          <span className="text-sm text-ink-soft">AI × IoT 成长档案</span>
        </div>

        {/* 简短说明 */}
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
          从兴趣探索到工程实践的成长记录——记录学习、实践与持续探索的过程。
        </p>

        {/* 少量入口 */}
        <nav className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {FOOTER_LINKS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className="text-ink-soft transition-colors hover:text-pine"
            >
              {label}
            </a>
          ))}
        </nav>

        {/* 版权信息 */}
        <div className="mt-8 border-t border-hairline pt-4">
          <p className="text-xs text-ink-soft">© 2026 {site.name}</p>
        </div>
      </div>
    </footer>
  )
}