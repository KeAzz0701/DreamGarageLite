import { Reveal, RevealGroup } from '@/components/motion/reveal'

const steps = [
  {
    no: '01',
    title: 'お問い合わせ・資料請求',
    description: 'まずはフォームからお気軽にご連絡ください。担当者が導入のご相談を承ります。',
  },
  {
    no: '02',
    title: 'オンラインデモ・ご提案',
    description: '実際の画面をご覧いただきながら、工場に合った使い方をご提案します。',
  },
  {
    no: '03',
    title: '初期設定・データ登録',
    description: '既存の顧客・車両データの取り込みや初期設定を、専任スタッフがサポートします。',
  },
  {
    no: '04',
    title: '運用スタート',
    description: '導入後も操作サポートを継続。安心して日々の業務にお使いいただけます。',
  },
]

export function Steps() {
  return (
    <section className="border-t border-border bg-muted/50 py-24 md:py-36">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal direction="up" className="max-w-2xl">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-primary" aria-hidden="true" />
            <p className="eyebrow text-primary">Flow</p>
          </div>
          <h2 className="mt-6 text-[1.85rem] leading-[1.5] md:text-[2.6rem]">導入の流れ</h2>
          <p className="mt-6 text-pretty text-[15px] leading-loose text-muted-foreground">
            お問い合わせから運用開始まで、専任スタッフがしっかりサポートします。
          </p>
        </Reveal>

        <RevealGroup direction="up" staggerDelay={0.12} className="mt-16 grid md:mt-20 md:grid-cols-4">
          {steps.map((step, i) => (
            <div
              key={step.no}
              className={`relative border-l border-primary/30 py-2 pl-7 pb-12 md:border-l-0 md:border-t md:pt-10 md:pr-8 md:pb-0 md:pl-0 ${
                i === steps.length - 1 ? 'pb-0' : ''
              }`}
            >
              <span
                className="absolute top-3 -left-[5px] size-2.5 rotate-45 bg-primary md:-top-[5px] md:left-0"
                aria-hidden="true"
              />
              <span className="eyebrow text-primary">Step {step.no}</span>
              <h3 className="mt-3 text-[1.2rem] leading-snug">{step.title}</h3>
              <p className="mt-3 text-[14px] leading-loose text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
