'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const EASE = [0.21, 0.47, 0.32, 0.98] as const

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0e0e10] text-[#f3eee4]">
      {/* 背景写真: ゆっくりズームアウトしながら現れる */}
      <motion.div
        className="absolute inset-0 -z-10"
        initial={{ scale: 1.12, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.2, ease: EASE }}
      >
        <Image
          src="/hero-garage.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center] md:object-center"
        />
      </motion.div>
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0e0e10] via-[#0e0e10]/80 to-[#0e0e10]/35 md:bg-gradient-to-r md:from-[#0e0e10] md:via-[#0e0e10]/80 md:to-[#0e0e10]/10"
        aria-hidden="true"
      />

      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-end px-5 pt-32 pb-14 md:min-h-[calc(100svh-5rem)] md:justify-center md:px-8 md:pb-24">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
          className="flex items-center gap-4"
        >
          <span className="gold-rule" aria-hidden="true" />
          <span className="eyebrow text-gold">Garage Karte</span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
          className="mt-5 text-[13px] tracking-[0.2em] text-[#f3eee4]/70"
        >
          整備工場向けクラウド管理システム
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.75, ease: EASE }}
          className="mt-4 text-[1.95rem] leading-[1.5] tracking-[0.04em] sm:text-[2.6rem] md:text-6xl md:leading-[1.3]"
        >
          整備工場のカルテ、
          <br />
          <span className="bg-gradient-to-r from-[#e6cf9c] via-[#c9a96e] to-[#a8844a] bg-clip-text text-transparent">
            まるごとデジタル化。
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.95, ease: EASE }}
          className="mt-7 max-w-md text-pretty text-[15px] leading-loose text-[#f3eee4]/75"
        >
          顧客・車両情報の管理から、予約・見積、LINEでの点検リマインドまで。
          「ガレージ・カルテ」が、町工場の毎日の業務をシンプルにまとめます。
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.1, ease: EASE }}
          className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <Link
            href="/contact"
            className="group inline-flex h-14 items-center justify-center gap-3 bg-gradient-to-r from-[#d9bd85] to-[#b8955a] px-8 text-[15px] font-bold tracking-[0.12em] text-[#0e0e10] transition-[filter] hover:brightness-110"
          >
            資料請求（無料）
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
          <Link
            href="/features"
            className="inline-flex h-14 items-center justify-center gap-3 border border-[#f3eee4]/30 px-8 text-[14px] tracking-[0.14em] text-[#f3eee4] transition-colors hover:border-gold hover:text-gold"
          >
            使い方を見る
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.3, ease: EASE }}
          className="mt-6 text-[12px] tracking-wider text-[#f3eee4]/50"
        >
          導入相談・お見積りは無料です。まずはお気軽にお問い合わせください。
        </motion.p>
      </div>

      {/* スクロールの合図 */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 hidden h-16 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-gold/70 md:block" aria-hidden="true" />
    </section>
  )
}
