import ArchiveCard from '../ui/ArchiveCard'
import TitleBadge from '../ui/TitleBadge'
import ImageCarousel from '../ImageCarousel'

// ProjectCard —— Works 项目档案业务卡（Phase 2-A-2）
// 定位：知道"项目档案"结构的业务卡；内部套 ArchiveCard 吃基础视觉，承载 content/image/tags 三段固定骨架
// 职责：组织双栏布局与项目字段排布；动画由 Section 层的 motion.div 提供，本组件不带动画
// 数据：接收单个 project 对象，业务展示（含 Featured 徽标、标签）内联实现，本轮不抽取 Badge/Chip

// p-0!：业务层强制清零 ArchiveCard 的 p-6/md:p-8（无 tailwind-merge，普通 p-0 会被 p-6 覆盖，故用 important 可靠覆盖 padding，使图片区贴边、由 overflow-hidden 裁角）
export default function ProjectCard({ project }) {
  return (
    <ArchiveCard interactive className="p-0! overflow-hidden border-0! rounded-[16px]!">
      <div className="grid gap-0 md:grid-cols-[1.1fr_0.9fr]">
        {/* content：项目档案内容列 */}
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="font-serif-lat text-sm text-pine">{project.archivedTag}</span>
            {project.featured && (
              <span className="rounded-full border border-clay px-2.5 py-0.5 text-xs text-clay">
                Featured
              </span>
            )}
            <span className="text-xs text-ink-soft">{project.statusLabel}</span>
          </div>

          <TitleBadge as="h3" level="h3-lg" className="mt-3">{project.name}</TitleBadge>
          <p className="text-sm text-ink-soft">{project.subtitle}</p>
          <p className="mt-3 text-base font-medium text-ink">{project.oneLiner}</p>

          <div className="mt-5">
            <TitleBadge as="h4" level="h4" className="mb-1">探索的问题</TitleBadge>
            <p className="text-base leading-relaxed text-ink-soft">{project.problem}</p>
          </div>
          <div className="mt-4">
            <TitleBadge as="h4" level="h4" className="mb-1">实践过程</TitleBadge>
            <p className="text-base leading-relaxed text-ink-soft">{project.process}</p>
          </div>
          <div className="mt-4">
            <TitleBadge as="h4" level="h4" className="mb-1">项目收获</TitleBadge>
            <p className="text-base leading-relaxed text-ink-soft">{project.outcome}</p>
          </div>

          {/* tags：项目技术标签 */}
          <div className="mt-5 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-hairline px-3 py-0.5 text-xs text-ink-soft"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* image：项目图片区（证明项目真实存在；支持 gallery/images/image 三种格式 + 占位兜底） */}
        <div className="min-h-[220px] border-t border-hairline bg-canvas md:border-l md:border-t-0">
          {project.gallery && project.gallery.length > 0 ? (
            // 格式 A：纯 URL 字符串数组（AI Learning Lab 等已有图集）
            <ImageCarousel images={project.gallery} alt={project.imageAlt || project.name} />
          ) : project.images && project.images.length > 0 ? (
            // 格式 B：对象数组 { src, alt, caption }（双人坦克对战等新项目）
            <ImageCarousel
              images={project.images}
              alt={project.name}
            />
          ) : project.image ? (
            // 格式 C：单张图片（兼容旧数据）
            <img
              src={project.image}
              alt={project.imageAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            // 兜底：无图占位
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 p-6">
              <span className="text-xs tracking-wide text-ink-soft">项目截图</span>
              <span className="text-xs text-ink-soft/70">
                {project.imageAlt} · 占位（后续替换）
              </span>
            </div>
          )}
        </div>
      </div>
    </ArchiveCard>
  )
}
