import { motion, useReducedMotion } from 'framer-motion'
import { contact } from '../data/site'
import SectionHeader from '../components/ui/SectionHeader'
import GlowCard from '../components/ui/GlowCard'

// Contact 联系方式 —— 克制档案/期刊系
// 成长档案最后的信息入口：标题 → 一句介绍 → 联系方式 → 一句结束语
// 无二维码/社交墙/商业合作入口/多余 CTA
export default function ContactSection() {
  const reduceMotion = useReducedMotion()
  const ease = [0.22, 0.61, 0.36, 1]
  const links = [contact.email, contact.emailAlt, contact.github]

  return (
    <section id="contact" className="mx-auto max-w-(--content-max) px-5 pt-(--section-pad-top)">
      {/* 标题 + 一句介绍 */}
      <SectionHeader eyebrow={contact.eyebrow} title={contact.title} subtitle={contact.intro} />

      {/* 联系方式（Email / Google Email / GitHub）—— 包进 GlowCard 作发光高亮卡；
          外层 border-y 移除（电光即边框），保留行内 divide-y 分隔；mx-auto max-w-[920px]
          为向外 60px 的辉光留呼吸间距，避免被视口裁切 */}
      <GlowCard className="mx-auto mt-8 max-w-[920px]" innerClassName="p-5">
        <ul className="divide-y divide-hairline">
        {links.map((item, i) => (
          <motion.li
            key={item.label}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: i * 0.06, ease }}
            className="flex flex-col gap-1 py-4 md:flex-row md:items-center md:justify-between"
          >
            <span className="text-sm text-ink-soft">
              {item.internal ? '# ' : ''}
              {item.label}
            </span>
            {/* 占位符弱化显示，避免被误认为真实信息 */}
            {item.placeholder ? (
              <span className="text-sm text-ink-soft/70">
                {item.value}
                <span className="ml-2 rounded-full border border-hairline px-2 py-0.5 text-xs">
                  待补充
                </span>
              </span>
            ) : item.internal ? (
              <a
                href={item.value}
                className="text-sm text-ink transition-colors hover:text-pine"
              >
                {item.value} →
              </a>
            ) : (
              <a
                href={item.mailto ? `mailto:${item.value}` : item.value}
                {...(item.mailto ? {} : { target: '_blank', rel: 'noreferrer' })}
                className="text-sm text-ink transition-colors hover:text-pine"
              >
                {item.value}
              </a>
            )}
          </motion.li>
        ))}
      </ul>
      </GlowCard>

      {/* 一句结束语 */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5 }}
        className="mt-10 font-serif-cn text-[20px] leading-relaxed text-ink"
      >
        {contact.closingText}
      </motion.p>

    </section>
  )
}
