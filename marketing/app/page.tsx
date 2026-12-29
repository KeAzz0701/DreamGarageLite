import { Hero } from '@/components/home/hero'
import { FeatureHighlights } from '@/components/home/feature-highlights'
import { Steps } from '@/components/home/steps'
import { MonitorBanner } from '@/components/home/monitor-banner'
import { FinalCta } from '@/components/home/final-cta'

export default function HomePage() {
  return (
    <main>
      <Hero />
      <FeatureHighlights />
      <MonitorBanner />
      <Steps />
      <FinalCta />
    </main>
  )
}
