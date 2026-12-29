import type { Metadata } from 'next'
import { Check, MessageSquareHeart, Users2, Gift } from 'lucide-react'
import { PageHero } from '@/components/page-hero'
import { ContactForm } from '@/components/contact/contact-form'
import { Reveal } from '@/components/motion/reveal'

export const metadata: Metadata = {
  title: '先行導入モニター募集',
  description:
    '「ガレージ・カルテ」の先行導入モニターを5社限定で募集しています。利用料無料、実際の現場でお試しいただきフィードバックをお寄せください。',
}

const benefits = [
  {
    icon: Gift,
    title: 'モニター期間中は無料',
    description: '先行導入モニターの期間中、利用料は一切かかりません。まずは実際の現場で試していただくための企画です。',
  },
  {
    icon: Users2,
    title: '5社限定',
    description: '一社ずつ丁寧にサポートしたいため、今回は5社限定での募集です。導入時の設定もこちらでお手伝いします。',
  },
  {
    icon: MessageSquareHeart,
    title: '現場の声を製品に反映',
    description: '使ってみて感じた使いにくさ・欲しい機能を直接お聞かせください。いただいたご意見は開発に反映していきます。',
  },
]

const targets = [
  '車検・点検の案内をハガキや電話で行っていて手間を感じている',
  '顧客・車両の情報や整備履歴が紙やExcelでバラバラになっている',
  '予約のダブルブッキングや確認漏れが起きたことがある',
  '見積書の作成に毎回時間がかかっている',
]

export default function MonitorPage() {
  return (
    <main>
      <PageHero
        eyebrow="Pilot Program"
        title={
          <>
            先行導入モニター
            <br />
            5社限定募集
          </>
        }
        description="整備工場向け管理システム「ガレージ・カルテ」を、実際の現場で無料でお試しいただけるモニターを募集しています。顧客・車両管理、LINE点検リマインド、予約管理、見積作成までをまとめてご体験ください。"
      />

      <section className="bg-background py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <Reveal className="max-w-2xl">
            <div className="flex items-center gap-4">
              <span className="h-px w-12 bg-primary" aria-hidden="true" />
              <p className="eyebrow text-primary">Benefits</p>
            </div>
            <h2 className="mt-6 text-[1.75rem] leading-[1.5] md:text-[2.4rem]">モニターの内容</h2>
          </Reveal>

          <div className="mt-14 grid border-t border-border md:grid-cols-3 md:border-t-0">
            {benefits.map((benefit, index) => (
              <Reveal key={benefit.title} delay={index * 0.08}>
                <div
                  className={`h-full border-b border-border py-10 md:border-t md:border-b-0 md:py-12 md:pr-10 ${
                    index > 0 ? 'md:border-l md:pl-10' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-5xl leading-none text-primary/25">0{index + 1}</span>
                    <benefit.icon className="size-5 text-primary" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="mt-7 text-[1.35rem] leading-snug">{benefit.title}</h3>
                  <p className="mt-4 text-[14px] leading-loose text-muted-foreground">{benefit.description}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.15} className="relative mt-20 overflow-hidden bg-[#0e0e10] px-7 py-12 text-[#f3eee4] md:mt-28 md:px-14 md:py-16">
            <div className="hairline-grid pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-3 border border-gold/25 md:inset-4" aria-hidden="true" />
            <div className="relative">
              <p className="eyebrow text-gold">For You</p>
              <h3 className="mt-5 text-[1.5rem] leading-[1.5] md:text-[2rem]">こんな整備工場に<br className="sm:hidden" />おすすめです</h3>
              <ul className="mt-9 grid gap-x-12 gap-y-5 md:grid-cols-2">
                {targets.map((item) => (
                  <li key={item} className="flex items-start gap-4 border-b border-[#f3eee4]/10 pb-5 text-[14px] leading-loose text-[#f3eee4]/80">
                    <Check className="mt-1.5 size-4 shrink-0 text-gold" strokeWidth={2} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="apply" className="border-t border-border bg-muted/50 py-24 md:py-32">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <div className="text-center">
            <p className="eyebrow text-primary">Application</p>
            <h2 className="mt-5 text-[1.75rem] leading-[1.5] md:text-[2.4rem]">モニター応募フォーム</h2>
            <span className="mx-auto mt-7 block h-px w-14 bg-primary/50" aria-hidden="true" />
            <p className="mt-7 text-[14px] leading-loose text-muted-foreground">
              下記フォームの「お問い合わせ内容」欄に「先行導入モニター希望」とご記入のうえ、送信してください。
              内容を確認のうえ、2営業日以内にご連絡いたします。
            </p>
          </div>
          <div className="mt-12">
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  )
}
