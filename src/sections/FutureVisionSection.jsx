import { motion, useReducedMotion } from 'framer-motion'
import { futureVision } from '../data/site'
import SectionHeader from '../components/ui/SectionHeader'
import TitleBadge from '../components/ui/TitleBadge'
import GlowCard from '../components/ui/GlowCard'

// Future Vision 未来方向 —— 克制档案/期刊系
// 档案最后收束：未来想沿什么方向继续成长
// 结构：标题 → 一句简介 → 三个方向卡片 → 收尾文案（无 CTA/跳转/时间线/长文）
export default function FutureVisionSection() {
  const reduceMotion = useReducedMotion()
  const ease = [0.22, 0.61, 0.36, 1]

  return (
    <section id="future" className="mx-auto max-w-(--content-max) px-5 pt-(--section-pad-top)">
      {/* 标题 + 一句简介 */}
      <SectionHeader eyebrow={futureVision.eyebrow} title="未来方向" subtitle={futureVision.intro} />

      {/* 三个方向卡片 */}
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {futureVision.directions.map((dir, i) => (
          <motion.article
            key={dir.id}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: i * 0.1, ease }}
          >
            <GlowCard innerClassName="p-6">
              <span className="font-serif-lat text-sm text-pine">{dir.id}</span>
              <TitleBadge as="h3" level="h3" className="mt-2">{dir.title}</TitleBadge>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">{dir.content}</p>
            </GlowCard>
          </motion.article>
        ))}
      </div>

      {/* 收尾文案 */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="mx-auto mt-12 max-w-[640px] text-center font-serif-cn text-[20px] leading-relaxed text-ink"
      >
        {futureVision.closing}
      </motion.p>
    </section>
  )
}
