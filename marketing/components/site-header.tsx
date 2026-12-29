'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, ArrowRight } from 'lucide-react'
import { navItems } from '@/lib/site'
import { cn } from '@/lib/utils'
import { BrandMark } from '@/components/brand-mark'

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-gold/15 bg-[#0e0e10]/92 text-[#f3eee4] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:h-20 md:px-8">
        <Link href="/" onClick={() => setOpen(false)} aria-label="ガレージ・カルテ ホーム">
          <BrandMark tone="dark" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="メインナビゲーション">
          {navItems.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative py-2 text-[13px] tracking-[0.14em] transition-colors hover:text-gold',
                  active ? 'text-gold' : 'text-[#f3eee4]/75',
                )}
              >
                {item.label}
                {active && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-gold" aria-hidden="true" />}
              </Link>
            )
          })}
        </nav>

        <Link
          href="/monitor"
          className="hidden items-center gap-2 border border-gold/60 px-5 py-2.5 text-[13px] tracking-[0.14em] text-gold transition-colors hover:bg-gold hover:text-[#0e0e10] md:inline-flex"
        >
          モニター募集
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center text-[#f3eee4] md:hidden"
          aria-label={open ? 'メニューを閉じる' : 'メニューを開く'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" strokeWidth={1.5} /> : <Menu className="size-6" strokeWidth={1.5} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-gold/15 bg-[#0e0e10] md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col px-5 pt-2 pb-8" aria-label="モバイルナビゲーション">
            {navItems.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center justify-between border-b border-[#f3eee4]/10 py-4 font-serif text-[17px] tracking-[0.12em]',
                    active ? 'text-gold' : 'text-[#f3eee4]/90',
                  )}
                >
                  {item.label}
                  <ArrowRight className="size-4 text-gold/70" aria-hidden="true" />
                </Link>
              )
            })}
            <Link
              href="/monitor"
              onClick={() => setOpen(false)}
              className="mt-7 flex h-13 items-center justify-center gap-2 bg-gold text-[15px] font-bold tracking-[0.14em] text-[#0e0e10]"
            >
              先行導入モニターに応募する
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-3 flex h-12 items-center justify-center border border-[#f3eee4]/25 text-[14px] tracking-[0.14em] text-[#f3eee4]/85"
            >
              資料請求
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
