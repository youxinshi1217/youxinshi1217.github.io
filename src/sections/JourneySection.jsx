import { motion, useReducedMotion } from 'framer-motion'
import { journey } from '../data/site'
import SectionHeader from '../components/ui/SectionHeader'
import TitleBadge from '../components/ui/TitleBadge'

// Journey 成长轨迹 —— 克制档案/期刊系
// 成长故事模块（非简历时间线）：兴趣萌芽 → AI探索 → 能力积累 → 实践尝试 → 未来方向
// 动画遵循 site-spec timeline_expand：顺序节点浮现，默认灰 → 激活松木绿，viewport 进入触发
export default function JourneySection() {
  const reduceMotion = useReducedMotion()

  return (
    <section id="journey" className="mx-auto max-w-(--content-max) px-5 pt-(--section-pad-top)">
      {/* 区域标题 */}
      <SectionHeader eyebrow={journey.eyebrow} title="成长轨迹" subtitle={journey.subtitle} />

      {/* 垂直时间线 */}
      <ol className="relative mt-12 space-y-10 border-l border-hairline pl-6 md:mt-14">
        {journey.chapters.map((item, i) => (
          <motion.li
            key={item.chapter}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.45, delay: i * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
            className="relative"
          >
            {/* 节点圆点：默认 hairline，进入视口后变为松木绿 */}
            <span
              aria-hidden="true"
              className="absolute -left-[30px] top-1.5 h-2.5 w-2.5 rounded-full border border-pine bg-pine"
            />
            <div className="flex items-baseline gap-3">
              <span className="font-serif-lat text-sm text-pine">{item.chapter}</span>
              <TitleBadge as="h3" level="h3">{item.title}</TitleBadge>
            </div>
            <p className="mt-2 max-w-[560px] text-base leading-relaxed text-ink-soft">
              {item.description}
            </p>
            {/* 成长关键词（低饱和、小字、非堆砌墙） */}
            <div className="mt-3 flex flex-wrap gap-2">
              {item.keywords.map((k) => (
                <span
                  key={k}
                  className="rounded-full border border-hairline bg-surface px-3 py-0.5 text-xs text-ink-soft"
                >
                  {k}
                </span>
              ))}
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
