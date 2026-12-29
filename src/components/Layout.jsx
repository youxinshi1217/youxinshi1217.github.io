import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import ArchiveNavbar from './ArchiveNavbar'
import AmbientBackground from './AmbientBackground'
import SmoothScroll from './SmoothScroll'
import HeroSection from '../sections/HeroSection'
import { getSmoother } from '../lib/smoother'

const JourneySection = lazy(() => import('../sections/JourneySection'))
const CapabilitySection = lazy(() => import('../sections/CapabilitySection'))
const WorksSection = lazy(() => import('../sections/WorksSection'))
const LearningRecordsSection = lazy(() => import('../sections/LearningRecordsSection'))
const AIDeskSection = lazy(() => import('../sections/AIDeskSection'))
const FutureVisionSection = lazy(() => import('../sections/FutureVisionSection'))
const ContactSection = lazy(() => import('../sections/ContactSection'))
const ArchiveFooter = lazy(() => import('./ArchiveFooter'))

function LoadedSection({ children }) {
  useEffect(() => {
    const timer = setTimeout(() => getSmoother()?.refresh?.(), 50)
    return () => clearTimeout(timer)
  }, [])
  return children
}

function LazySection({ id, minHeight = 520, children }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [visible])

  if (!visible) {
    return <div ref={ref} id={id} data-lazy-id={id} style={{ minHeight }} />
  }

  return (
    <Suspense fallback={<div id={id} style={{ minHeight }} />}>
      <LoadedSection>{children}</LoadedSection>
    </Suspense>
  )
}

export default function Layout() {
  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      <AmbientBackground />
      <ArchiveNavbar />

      <SmoothScroll>
        <main className="relative z-10 pt-[var(--nav-h)]">
          <HeroSection />
          <LazySection id="journey" minHeight={620}>
            <JourneySection />
          </LazySection>
          <LazySection id="capability" minHeight={620}>
            <CapabilitySection />
          </LazySection>
          <LazySection id="works" minHeight={760}>
            <WorksSection />
          </LazySection>
          <LazySection id="learning-records" minHeight={760}>
            <LearningRecordsSection />
          </LazySection>
          <LazySection id="ai-desk" minHeight={620}>
            <AIDeskSection />
          </LazySection>
          <LazySection id="future" minHeight={520}>
            <FutureVisionSection />
          </LazySection>
          <LazySection id="contact" minHeight={520}>
            <ContactSection />
          </LazySection>
        </main>

        <LazySection id="footer" minHeight={200}>
          <ArchiveFooter className="relative z-10" />
        </LazySection>
      </SmoothScroll>
    </div>
  )
}
