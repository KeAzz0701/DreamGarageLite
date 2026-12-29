import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-[#0e0e10] text-[#f3eee4]">
      <div className="hairline-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 size-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(201,169,110,0.14),transparent_65%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-4xl px-5 py-24 text-center md:px-8 md:py-36">
        <Reveal direction="up">
          <p className="eyebrow text-gold">Contact</p>
          <h2 className="mt-6 text-balance text-[1.9rem] leading-[1.5] md:text-[2.8rem]">まずは、資料請求から。</h2>
          <span className="mx-auto mt-8 block h-px w-16 bg-gold/60" aria-hidden="true" />
          <p className="mx-auto mt-8 max-w-xl text-pretty text-[15px] leading-loose text-[#f3eee4]/70">
            「ガレージ・カルテ」の機能や料金の詳細をまとめた資料を無料でお送りします。
            導入のご相談・オンラインデモも承っておりますので、お気軽にお問い合わせください。
          </p>
          <div className="mt-12 flex justify-center">
            <Link
              href="/contact"
              className="group inline-flex h-14 w-full items-center justify-center gap-3 bg-gradient-to-r from-[#d9bd85] to-[#b8955a] px-10 text-[15px] font-bold tracking-[0.12em] text-[#0e0e10] transition-[filter] hover:brightness-110 sm:w-auto"
            >
              資料請求・お問い合わせ
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.1} className="mx-auto mt-16 max-w-xl border-t border-[#f3eee4]/10 pt-10">
          <p className="eyebrow text-[#f3eee4]/50">Mail</p>
          <a
            href="mailto:info@dreamgaragelite.com"
            className="mt-3 block font-serif text-xl tracking-wider break-all text-gold transition-opacity hover:opacity-80 md:text-2xl"
          >
            info@dreamgaragelite.com
          </a>
          <p className="mt-4 text-[13px] leading-relaxed text-[#f3eee4]/55">
            フォームからは24時間受け付けております。2営業日以内に担当者よりご返信いたします。
          </p>
        </Reveal>
      </div>
    </section>
  )
}
