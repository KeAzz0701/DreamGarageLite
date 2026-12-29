import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'

/** トップページから先行導入モニター募集ページへの導線。条件は /monitor の記載と同じ内容のみ */
export function MonitorBanner() {
  const items = ['5社限定', 'モニター期間中は無料', '導入時の設定をサポート']
  return (
    <section className="bg-background pb-24 md:pb-36">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal direction="up">
          <Link
            href="/monitor"
            className="group relative block overflow-hidden bg-[#0e0e10] px-7 py-12 text-[#f3eee4] md:px-16 md:py-16"
          >
            <div className="hairline-grid pointer-events-none absolute inset-0" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full bg-[radial-gradient(circle,rgba(201,169,110,0.22),transparent_65%)]"
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute inset-3 border border-gold/25 md:inset-4" aria-hidden="true" />

            <div className="relative grid items-center gap-10 md:grid-cols-12">
              <div className="md:col-span-7">
                <p className="eyebrow text-gold">Pilot Program</p>
                <h2 className="mt-5 text-[1.75rem] leading-[1.5] md:text-[2.4rem]">
                  先行導入モニター
                  <br />
                  5社限定募集
                </h2>
                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
                  {items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-[13px] tracking-wider text-[#f3eee4]/80">
                      <span className="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="md:col-span-5 md:text-right">
                <span className="inline-flex h-14 w-full items-center justify-center gap-3 bg-gradient-to-r from-[#d9bd85] to-[#b8955a] px-8 text-[15px] font-bold tracking-[0.12em] text-[#0e0e10] transition-[filter] group-hover:brightness-110 sm:w-auto">
                  募集の詳細を見る
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
