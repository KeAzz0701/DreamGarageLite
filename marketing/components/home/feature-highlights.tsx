import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { features } from '@/lib/features'
import { Reveal } from '@/components/motion/reveal'
import { FeatureMedia } from '@/components/home/feature-media'

export function FeatureHighlights() {
  return (
    <section className="bg-background py-24 md:py-36">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal direction="up" className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-primary" aria-hidden="true" />
            <p className="eyebrow text-primary">Features</p>
          </div>
          <h2 className="mt-6 text-balance text-[1.85rem] leading-[1.5] md:text-[2.6rem]">
            工場の業務に必要な機能を、
            <br className="hidden sm:block" />
            ひとつに。
          </h2>
          <p className="mt-6 text-pretty text-[15px] leading-loose text-muted-foreground">
            バラバラだった管理を「ガレージ・カルテ」に集約。パソコンが苦手な方でも使えるシンプルな操作性です。
          </p>
        </Reveal>

        <div className="mt-20 space-y-24 md:mt-28 md:space-y-36">
          {features.map((feature, index) => {
            const no = String(index + 1).padStart(2, '0')
            const reverse = index % 2 === 1
            return (
              <div key={feature.id} className="grid items-center gap-12 md:grid-cols-12 md:gap-16">
                <Reveal
                  direction={reverse ? 'right' : 'left'}
                  className={`md:col-span-6 ${reverse ? 'md:order-2 md:col-start-7' : ''}`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-serif text-6xl leading-none text-primary/25 md:text-7xl">{no}</span>
                    <span className="eyebrow text-muted-foreground">/ 0{features.length}</span>
                  </div>
                  <h3 className="mt-6 text-[1.6rem] leading-snug md:text-[2rem]">{feature.title}</h3>
                  <p className="mt-2 font-serif text-[15px] tracking-wider text-primary">{feature.short}</p>
                  <p className="mt-6 text-pretty text-[15px] leading-loose text-muted-foreground">{feature.description}</p>
                  <ul className="mt-7 space-y-3 border-t border-border pt-7">
                    {feature.points.map((point) => (
                      <li key={point} className="flex items-start gap-3 text-[14px] leading-relaxed">
                        <Check className="mt-1 size-3.5 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/features#${feature.id}`}
                    className="group mt-8 inline-flex items-center gap-3 border-b border-foreground/30 pb-1.5 text-[13px] tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
                  >
                    詳しく見る
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </Reveal>

                <Reveal
                  direction="up"
                  delay={0.1}
                  className={`relative md:col-span-5 ${reverse ? 'md:order-1 md:col-start-1' : 'md:col-start-8'}`}
                >
                  <div
                    className="absolute inset-x-4 top-12 bottom-0 border border-primary/25 bg-gradient-to-b from-muted to-muted/30 md:inset-x-6"
                    aria-hidden="true"
                  />
                  <div className="relative">
                    <FeatureMedia feature={feature} />
                  </div>
                </Reveal>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
