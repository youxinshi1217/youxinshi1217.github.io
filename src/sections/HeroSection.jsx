import { hero, site } from '../data/site'
import ProfileCard from '../components/ProfileCard'
import { scrollToTarget } from '../lib/smoother'

// Hero 首屏 —— 克制档案/期刊系
// 目标：让评委 3 秒内理解"这是准大学生 AI × IoT 探索者的成长档案"
// 动画原则：CSS Animation（Phase 4-1），Avatar 优先 → Name → Identity → CTA，总时长约 1s
export default function HeroSection() {
  const cardProps = {
    name: hero.name,
    title: site.role,
    handle: 'liangjiarui',
    status: 'Online',
    contactText: '联系我',
    avatarUrl: hero.avatar.src,
    avatarSrcSet: hero.avatar.srcSet,
    avatarSizes: hero.avatar.sizes,
    avatarBlurUrl: hero.avatar.blurSrc,
    avatarBlurSrcSet: hero.avatar.blurSrcSet,
    showUserInfo: true,
    enableTilt: true,
    enableMobileTilt: true,
    behindGlowEnabled: true,
    innerGradient: 'linear-gradient(145deg, #5C8C7C66 0%, #C99E6B55 100%)',
    onContactClick: () => {
      scrollToTarget('#contact', true)
    },
  }
  return (
    <section
      id="hero"
      className="mx-auto flex max-w-(--content-max) flex-col gap-8 px-5 pt-14 md:flex-row md:items-center md:pt-(--section-pad-top)"
    >
      {/* 左：文案 */}
      {/* data-speed="clamp(1.1)"：随滚动略快浮出；clamp() 保证首屏(above the fold)从自然位置开始，
          加载瞬间不偏移。左列本身无 transform 动画，避免与 ScrollSmoother 的 transform 冲突 */}
      <div className="flex-1" data-speed="clamp(1.1)">
        {/* 身份定位 */}
        <p
          className="animate-hero-fade-up mb-4 flex items-center gap-2 text-sm tracking-wide text-pine"
          style={{ animationDelay: '0.2s' }}
        >
          <span className="inline-block h-px w-6 bg-pine" aria-hidden="true" />
          {hero.identity}
        </p>

        {/* Hero 主标题 */}
        <h1
          className="animate-hero-fade-up text-[38px] leading-tight text-ink md:text-[56px]"
          style={{ animationDelay: '0.1s' }}
        >
          {hero.name}
          <span className="mt-2 block text-[24px] font-medium text-ink-soft md:text-[30px]">
            {hero.headline}
          </span>
        </h1>

        {/* 开篇价值主张 */}
        <p
          className="animate-hero-fade-up mt-6 max-w-[560px] text-base leading-relaxed text-ink-soft"
          style={{ animationDelay: '0.3s' }}
        >
          {hero.valueProposition}
        </p>

        <p
          className="animate-hero-fade-up mt-2 text-sm text-ink-soft/80"
          style={{ animationDelay: '0.4s' }}
        >
          {hero.subtitle}
        </p>

        {/* 双 CTA */}
        <div
          className="animate-hero-fade-up mt-8 flex flex-wrap gap-3"
          style={{ animationDelay: '0.5s' }}
        >
          {[...hero.cta]
            .sort((a, b) => a.rank - b.rank)
            .map((btn) =>
              btn.primary ? (
                <a
                  key={btn.target}
                  href={btn.target}
                  className="rounded-[10px] bg-pine px-5 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:opacity-90"
                >
                  {btn.text}
                </a>
              ) : (
                <a
                  key={btn.target}
                  href={btn.target}
                  className="rounded-[10px] border border-hairline bg-surface px-5 py-3 text-sm font-medium text-ink transition hover:-translate-y-0.5 hover:border-clay"
                >
                  {btn.text}
                </a>
              ),
            )}
        </div>
      </div>

      {/* 右：个人资料卡（优化版 ProfileCard，暖色适配站点调性） */}
      {/* animate-hero-avatar 外层带 CSS scale + 无限 breathe 动画，会覆盖内联 transform；
          因此 data-lag 不能放在这一层，也不能放在 ProfileCard 根（有 tilt 倾斜）。
          这里插入一层「无任何动画的干净 div」承载 data-lag，避免 transform 冲突。 */}
      <div className="animate-hero-avatar flex-1">
        <div data-lag="0.4">
          <ProfileCard {...cardProps} variant="A" />
        </div>
      </div>
    </section>
  )
}
