import { motion, useReducedMotion } from 'framer-motion'
import SectionHeader from '../components/ui/SectionHeader'
import DriftWall from '../components/driftwall/DriftWall'

// Learning Records 学习记录 —— 30 张 AI 证书轮播
// 克制档案系：SectionHeader 保持原有风格，主体换为 DriftWall 证书墙
// 图片来自 public/certs/，30+ 张证书按档案目录式呈现
const CERTS = [
  { image: '/certs/微信图片_20260815160538_2_2.webp',  alt: '阿里云达摩院初级人工智能训练师' },
  { image: '/certs/微信图片_20260815160545_3_2.webp',  alt: '阿里云达摩院高级人工智能训练师' },
  { image: '/certs/微信图片_20260815160720_4_2.webp',  alt: '阿里云大模型 Clauder 认证：基于通义灵码实现高效 AI 编程实践' },
  { image: '/certs/微信图片_20260815161512_5_2.webp',  alt: '阿里云大模型Clauder认证：基于百炼平台构建智能体应用' },
  { image: '/certs/微信图片_20260815161817_6_2.webp',  alt: '阿里云基于PAI  ArtLab的AIGC设计基础' },
  { image: '/certs/微信图片_20260815161834_7_2.webp',  alt: '阿里云人工智能 Clouder 认证： VISION 人工智能设计（入门）' },
  { image: '/certs/微信图片_20260815161852_8_2.webp',  alt: '阿里云大模型Clouder认证：Spring  AI应用开发(入门)' },
  { image: '/certs/微信图片_20260815161918_9_2.webp',  alt: '阿里云人工智能 Clouder 认证 ：VISION 人工智能设计（进阶）' },
  { image: '/certs/微信图片_20260815162022_10_2.webp', alt: '阿里云人工智能 Clouder 认证：利用大模型提升内容生产力' },
  { image: '/certs/微信图片_20260815162034_11_2.webp', alt: '阿里云大模型Clouder认证：RAG应用构建及优化' },
  { image: '/certs/微信图片_20260815171843_14_2.webp', alt: '科大讯飞「Prompt 工程师认证」' },
  { image: '/certs/微信图片_20260815171902_15_2.webp', alt: '科大讯飞「智能体工程师认证」证书' },
  { image: '/certs/微信图片_20260815171915_16_2.webp', alt: '科大讯飞「微调工程师认证」' },
  { image: '/certs/微信图片_20260815172102_17_2.webp', alt: '科大讯飞「RAG工程师认证」' },
  { image: '/certs/微信图片_20260815172342_18_2.webp', alt: '玻尔「AI4S Cup - Python 基础能力认证」' },
  { image: '/certs/微信图片_20260815173254_19_2.webp', alt: '华为人工智能初识微认证' },
  { image: '/certs/微信图片_20260815173346_20_2.webp', alt: '华为人工智能认证：AI智能语音识别计算器' },
  { image: '/certs/微信图片_20260815173416_21_2.webp', alt: '华为人工智能认证：基于AI Agent实现人机AI扑克对战' },
  { image: '/certs/微信图片_20260815173506_22_2.webp', alt: '华为人工智能认证：大模型的咒语-Prompt工程' },
  { image: '/certs/微信图片_20260815173528_23_2.webp', alt: '华为人工智能认证：AI打造专属企业风格海报' },
  { image: '/certs/微信图片_20260815173544_24_2.webp', alt: '华为人工智能认证：基于昇腾云服务训练YOLOv8模型实现目标检测' },
  { image: '/certs/微信图片_20260815173558_25_2.webp', alt: '华为人工智能认证：华为云码道CodeArts实战速成' },
  { image: '/certs/微信图片_20260815173933_26_2.webp', alt: 'Datawhale & 豆包 MarsCode 联合颁发的 AI + 编程能力认证' },
  { image: '/certs/微信图片_20260815173948_27_2.webp', alt: 'Datawhale & 科大讯飞联合颁发的 Prompt Engineer 证书' },
  { image: '/certs/微信图片_20260815174003_28_2.webp', alt: 'Datawhale & 浪潮信息联合颁发的「大模型开发工程师」证书' },
  { image: '/certs/微信图片_20260815174022_29_2.webp', alt: 'Datawhale & 魔搭社区 联合颁发的 Agent Engineer 证书' },
  { image: '/certs/微信图片_20260815183903_30_2.webp', alt: 'Datawhale & 易汤小浣熊家族联合颁发的 AI + 数据分析能力认证' },
  { image: '/certs/微信图片_20260815191247_31_2.webp', alt: 'Datawhale & 文付宝百宝箱 联合颁发的 Agent Engineer 能力认证' },
  { image: '/certs/微信图片_20260815191300_32_2.webp', alt: 'Datawhale & 科大讯飞星愿 MaaS 平台联合颁发的 Fine-tuning Engineer 能力认证' },
  { image: '/certs/微信图片_20260815191312_33_2.webp', alt: 'Datawhale & 能动云 & 杭州市人工智能学会 联合颁发的 LM Engineer 认证' },
]

export default function LearningRecordsSection() {
  const reduceMotion = useReducedMotion()
  const ease = [0.22, 0.61, 0.36, 1]

  return (
    <section
      id="learning-records"
      className="mx-auto max-w-(--content-max) px-5 pt-(--section-pad-top)"
    >
      {/* 区域标题：保持原有档案系风格 */}
      <SectionHeader
        eyebrow="AI 认证 · 30+ 项"
        title="学习记录"
        subtitle="入学前累计完成 30 项 AI 方向认证，涵盖大模型应用、Prompt 设计、AIGC、AI Agent、人工智能训练等领域。"
      />

      {/* 证书轮播墙：DriftWall 三维漂移卡片，鼠标视差 + 悬停高亮 */}
      <div className="mt-8 h-[520px] w-full">
        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: 0.1, ease }}
          className="h-full w-full"
        >
          <DriftWall
            items={CERTS}
            columns={6}
            tileWidth={170}
            tileHeight={110}
            gap={12}
            radius={8}
            speed={32}
            tilt={10}
            turn={-8}
            lift={40}
            dim={0.48}
            fade={0.55}
            reducedMotion={reduceMotion}
          />
        </motion.div>
      </div>

    </section>
  )
}
