import Link from 'next/link'
import { navItems, siteConfig, socialLinks } from '@/lib/site'
import { BrandMark } from '@/components/brand-mark'

export function SiteFooter() {
  return (
    <footer className="relative bg-[#0b0b0c] text-[#ece6da]">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/50 to-transparent" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <BrandMark tone="dark" />
            <p className="mt-6 max-w-xs text-[13px] leading-loose text-[#ece6da]/60">
              整備工場のための顧客・車両管理クラウド。日々の業務をシンプルに、確かに。
            </p>
          </div>

          <div className="md:col-span-2">
            <h2 className="eyebrow text-gold">Menu</h2>
            <ul className="mt-5 space-y-3.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[13px] tracking-wider text-[#ece6da]/70 transition-colors hover:text-gold">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/monitor" className="text-[13px] tracking-wider text-[#ece6da]/70 transition-colors hover:text-gold">
                  先行導入モニター募集
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="eyebrow text-gold">Company</h2>
            <address className="mt-5 space-y-2 text-[13px] not-italic leading-relaxed text-[#ece6da]/70">
              <p>{siteConfig.companyName}</p>
              <p>
                <a href="mailto:info@dreamgaragelite.com" className="break-all transition-colors hover:text-gold">
                  info@dreamgaragelite.com
                </a>
              </p>
            </address>
          </div>

          <div className="md:col-span-3">
            <h2 className="eyebrow text-gold">Follow</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3.5 md:grid-cols-1">
              {socialLinks.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] tracking-wider text-[#ece6da]/70 transition-colors hover:text-gold"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-[#ece6da]/10 pt-7 text-[11px] tracking-wider text-[#ece6da]/45 md:flex-row md:items-center md:justify-between">
          <p>&copy; {new Date().getFullYear()} {siteConfig.companyName} All rights reserved.</p>
          <Link href="/terms" className="transition-colors hover:text-gold">
            利用規約・プライバシーポリシー・特定商取引法に基づく表記
          </Link>
        </div>
      </div>
    </footer>
  )
}
