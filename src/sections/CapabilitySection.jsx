import { motion, useReducedMotion } from 'framer-motion'
import { capability } from '../data/site'
import SectionHeader from '../components/ui/SectionHeader'
import TitleBadge from '../components/ui/TitleBadge'
import GlowCard from '../components/ui/GlowCard'

// Capability 能力地图 —— 克制档案/期刊系
// 回答"目前正在探索和积累哪些方向能力"，成长方向 > 技术数量
// 学习路径式（探索→实践→应用），非技能评分墙，无百分比/雷达图/圆环等量化
export default function CapabilitySection() {
  const reduceMotion = useReducedMotion()
  const ease = [0.22, 0.61, 0.36, 1]

  return (
    <section id="capability" className="mx-auto max-w-(--content-max) px-5 pt-(--section-pad-top)">
      {/* 区域标题 */}
      <SectionHeader eyebrow={capability.eyebrow} title="能力地图" subtitle={capability.subtitle} />

      {/* 能力分类卡片：探索 → 实践 → 应用 */}
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {capability.path.map((stage, i) => (
          <motion.article
            key={stage.stage}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: i * 0.1, ease }}
          >
            <GlowCard innerClassName="p-6">
              <div className="flex items-center gap-3">
                <span className="font-serif-lat text-sm text-pine">0{i + 1}</span>
                <TitleBadge as="h3" level="h3">{stage.stage}</TitleBadge>
              </div>
              <p className="mt-1 text-xs text-ink-soft">{stage.label}</p>

              <ul className="mt-4 space-y-2.5">
                {stage.items.map((item) => (
                  <li key={item} className="flex items-baseline gap-2 text-base text-ink">
                    <span aria-hidden="true" className="text-pine">
                      ·
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </GlowCard>
          </motion.article>
        ))}
      </div>

      {/* 路径提示（克制、小字） */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5 }}
        className="mt-8 text-sm text-ink-soft"
      >
        {capability.presentation}
      </motion.p>
    </section>
  )
}
