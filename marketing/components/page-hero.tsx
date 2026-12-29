'use client'

import { motion } from 'framer-motion'

const EASE = [0.21, 0.47, 0.32, 0.98] as const

export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: React.ReactNode
  description: string
}) {
  return (
    <section className="relative overflow-hidden bg-[#0e0e10] text-[#f3eee4]">
      <div className="hairline-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full bg-[radial-gradient(circle,rgba(201,169,110,0.16),transparent_65%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-5 pt-20 pb-16 md:px-8 md:pt-28 md:pb-24">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
          className="flex items-center gap-4"
        >
          <span className="gold-rule" aria-hidden="true" />
          <p className="eyebrow text-gold">{eyebrow}</p>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
          className="mt-6 text-[1.75rem] leading-[1.5] md:text-[3.25rem] md:leading-[1.35]"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
          className="mt-7 max-w-2xl text-pretty text-[15px] leading-loose text-[#f3eee4]/70 md:text-base"
        >
          {description}
        </motion.p>
      </div>
    </section>
  )
}
