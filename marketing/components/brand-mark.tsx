import { siteConfig } from '@/lib/site'

/** ロゴ: 金の細枠に「GK」モノグラム + 明朝のプロダクト名 */
export function BrandMark({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const onDark = tone === 'dark'
  return (
    <span className="flex items-center gap-3">
      <span
        className="flex size-9 items-center justify-center border border-gold/70 font-serif text-[13px] font-bold tracking-[0.08em] text-gold"
        aria-hidden="true"
      >
        GK
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`font-serif text-[15px] font-bold tracking-[0.12em] ${onDark ? 'text-[#f3eee4]' : 'text-foreground'}`}
        >
          {siteConfig.productName}
        </span>
        <span className={`text-[9px] font-medium tracking-[0.28em] uppercase ${onDark ? 'text-[#f3eee4]/50' : 'text-muted-foreground'}`}>
          by {siteConfig.companyName}
        </span>
      </span>
    </span>
  )
}
