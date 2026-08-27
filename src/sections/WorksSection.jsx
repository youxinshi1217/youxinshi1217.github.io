import { motion, useReducedMotion } from 'framer-motion'
import { works } from '../data/site'
import ProjectCard from '../components/cards/ProjectCard'
import SectionHeader from '../components/ui/SectionHeader'
import TitleBadge from '../components/ui/TitleBadge'
import GlowCard from '../components/ui/GlowCard'

// Works 项目档案 —— 克制档案/期刊系
// 回答"如何把学习和探索转化为真实实践"：项目成果 + 成长过程，非技术展示墙
// 每卡：编号/名称/一句话/探索的问题/实践过程/项目收获/技术标签/图片区
export default function WorksSection() {
  const reduceMotion = useReducedMotion()
  const ease = [0.22, 0.61, 0.36, 1]

  return (
    <section id="works" className="mx-auto max-w-(--content-max) px-5 pt-(--section-pad-top)">
      {/* 区域标题 */}
      <SectionHeader eyebrow={works.eyebrow} title="实践项目" subtitle={works.subtitle} />

      {/* 项目档案卡：motion.div 为动画壳（不产生嵌套 article），卡片本体由 ProjectCard 提供 */}
      <div className="mt-10 space-y-8">
        {works.projects.map((project, i) => (
          <div key={project.id}>
            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.08, ease }}
            >
              <GlowCard>
                <ProjectCard project={project} />
              </GlowCard>
            </motion.div>
            {/* AI Learning Lab 探索路径：experiments 数据驱动的编号进程列表（Phase 4-2） */}
            {project.experiments && (
              <ExperimentTimeline experiments={project.experiments} />
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

// ExperimentTimeline —— WorksSection 内部局部渲染（Phase 4-2）
// 定位：AI Learning Lab 的成长过程档案（探索路径），编号进程列表，非成果墙
// 复用 LearningRecordsSection 的 <ol>/<li> 档案列表风格；数据驱动，不新增字段
function ExperimentTimeline({ experiments }) {
  const reduceMotion = useReducedMotion()
  const ease = [0.22, 0.61, 0.36, 1]

  return (
    <div className="mt-6">
      <TitleBadge as="h4" level="h4" className="mb-3">探索路径</TitleBadge>
      <ol className="border-t border-hairline">
        {experiments.map((exp, i) => (
          <motion.li
            key={exp.title}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: i * 0.1, ease }}
            className="grid grid-cols-[42px_1fr] gap-x-4 gap-y-2 border-b border-hairline py-5 md:grid-cols-[48px_220px_1fr] md:items-start"
          >
            {/* 编号 */}
            <span className="font-serif-lat text-sm text-pine">
              {String(i + 1).padStart(2, '0')}
            </span>

            {/* 左列：实验名称 + 方向 */}
            <div>
              <TitleBadge as="h4" level="h3">{exp.title}</TitleBadge>
              <p className="mt-1 text-xs text-ink-soft">{exp.focus}</p>
            </div>

            {/* 右列：实验记录 */}
            <div className="col-start-2 md:col-start-3">
              <p className="text-base leading-relaxed text-ink-soft">{exp.summary}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
