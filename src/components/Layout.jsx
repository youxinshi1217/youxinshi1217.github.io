import ArchiveNavbar from './ArchiveNavbar'
import ArchiveFooter from './ArchiveFooter'
import AmbientBackground from './AmbientBackground'
import SmoothScroll from './SmoothScroll'
import HeroSection from '../sections/HeroSection'
import JourneySection from '../sections/JourneySection'
import CapabilitySection from '../sections/CapabilitySection'
import WorksSection from '../sections/WorksSection'
import LearningRecordsSection from '../sections/LearningRecordsSection'
import AIDeskSection from '../sections/AIDeskSection'
import FutureVisionSection from '../sections/FutureVisionSection'
import ContactSection from '../sections/ContactSection'

// 基础框架 —— 阶段占位布局（后续各 section 独立开发后替换）
// 当前为可运行骨架：顶部导航占位 + Hero 首发 + Journey + 页脚
export default function Layout() {
  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      {/* 背景氛围层（P0）：fixed 固定铺底，纯装饰 —— 必须在 #smooth-wrapper 之外，
          否则会被 content 的 transform 新建的包含块困住 */}
      <AmbientBackground />

      {/* 顶部导航 —— ArchiveNavbar（fixed）：同样在 wrapper 之外 */}
      <ArchiveNavbar />

      {/* 滚动平滑容器：仅此处内容随平滑滚动移动；main + footer 包进 wrapper */}
      <SmoothScroll>
        {/* 导航栏已改为 fixed 脱离文档流，这里补回其高度，避免首屏内容被遮住 */}
        <main className="relative z-10 pt-[var(--nav-h)]">
          <HeroSection />
          {/* 成长轨迹 —— JourneySection（Phase 1-C-2） */}
          <JourneySection />
          {/* 能力地图 —— CapabilitySection（Phase 1-C-3） */}
          <CapabilitySection />
          {/* 实践项目 —— WorksSection（Phase 1-C-4） */}
          <WorksSection />
          {/* 学习记录 —— LearningRecordsSection（Phase 1-C-5） */}
          <LearningRecordsSection />
          {/* AI 探索台 —— AIDeskSection（Phase 1-C-6） */}
          <AIDeskSection />
          {/* 未来方向 —— FutureVisionSection（Phase 1-C-7） */}
          <FutureVisionSection />
          {/* 联系方式 —— ContactSection（Phase 1-C-8） */}
          <ContactSection />
        </main>

        {/* 页脚 —— ArchiveFooter（Phase 1-C-9-B） */}
        <ArchiveFooter className="relative z-10" />
      </SmoothScroll>
    </div>
  )
}