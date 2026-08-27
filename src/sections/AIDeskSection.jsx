import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { aiDesk } from '../data/site'
import ArchiveButton from '../components/ui/ArchiveButton'
import TitleBadge from '../components/ui/TitleBadge'
import GlowCard from '../components/ui/GlowCard'

// AI 探索台 —— Lite Preset QA（克制档案/期刊系）
// 展示「如何设计轻量 AI 交互入口」，而非聊天机器人
// 交互：预设问题 → 意图匹配 → 结构化回答 → 跳转相关档案模块
// 禁用：自由输入/实时生成/API/聊天历史/打字机/AI 思考动画
export default function AIDeskSection() {
  const reduceMotion = useReducedMotion()
  const [activeId, setActiveId] = useState(aiDesk.qa[0].id)
  const active = aiDesk.qa.find((q) => q.id === activeId) ?? aiDesk.qa[0]
  const ease = [0.22, 0.61, 0.36, 1]

  return (
    <section id="ai-desk" className="mx-auto max-w-(--content-max) px-5 pt-(--section-pad-top)">
      {/* 标题区域 */}
      <motion.header
        initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.5, ease }}
      >
        <div className="mb-4">
          <TitleBadge as="span" level="eyebrow">{aiDesk.eyebrow}</TitleBadge>
        </div>
        {/* 与 SectionHeader 一致：改用 .sec-title-fx 作用域限幅（见 SmoothScroll 的 smoother.effects） */}
        <div className="sec-title-fx">
          <TitleBadge as="h2" level="h2">{aiDesk.title}</TitleBadge>
        </div>
        <p className="mt-5 max-w-[600px] text-base text-ink-soft">{aiDesk.disclaimer}</p>
        <p className="mt-1 text-sm text-ink-soft">{aiDesk.intro}</p>
      </motion.header>

      {/* 问题选择区域：6 个精选预设问题 */}
      <div className="mt-8 flex flex-wrap gap-2.5">
        {aiDesk.qa.map((item) => {
          const isActive = item.id === activeId
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              aria-pressed={isActive}
              className={
                'rounded-full border px-4 py-2 text-sm transition-colors duration-200 ' +
                (isActive
                  ? 'border-pine bg-pine text-white'
                  : 'border-hairline bg-surface text-ink hover:border-pine hover:text-pine')
              }
            >
              {item.question}
            </button>
          )
        })}
      </div>

      {/* 回答区域：Archive Response Card */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          <motion.article
            key={active.id}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease }}
          >
            <GlowCard innerClassName="p-6 md:p-8">
              <p className="text-xs tracking-wide text-pine">Archive Response</p>
              <TitleBadge as="h3" level="h3" className="mt-2">{active.question}</TitleBadge>
              <p className="mt-3 max-w-[640px] text-base leading-relaxed text-ink-soft">
                {active.answer}
              </p>
              <div className="mt-5">
                <ArchiveButton href={active.target}>
                  {active.link} <span aria-hidden="true">→</span>
                </ArchiveButton>
              </div>
            </GlowCard>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  )
}
