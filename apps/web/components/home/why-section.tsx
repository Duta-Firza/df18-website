import { t as tr, type Locale } from '@df18/content'
import { home, stats } from '@df18/content/fixtures'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { getTranslations } from 'next-intl/server'
import { Icon } from '@/components/icon'

export async function WhySection({ locale }: { locale: Locale }) {
  const common = await getTranslations({ locale, namespace: 'common' })
  const copy = home.why
  const hasPlaceholder = stats.some((s) => s.placeholder)
  return (
    <Section className="border-y border-line bg-surface/40">
      <div aria-hidden className="bg-line-grid absolute inset-0 mask-fade-y" />
      <Container className="relative grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={tr(copy.eyebrow, locale)}
            title={tr(copy.title, locale)}
            description={tr(copy.description, locale)}
          />
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
            {stats.map((stat) => (
              <div key={tr(stat.label, 'en')} className="flex flex-col gap-1 bg-surface p-5 sm:p-6">
                <dt className="order-2 text-sm text-muted">{tr(stat.label, locale)}</dt>
                <dd className="order-1 font-display text-3xl font-semibold text-fg sm:text-4xl">
                  {stat.value}
                  {stat.placeholder ? (
                    <span
                      className="ml-1 align-super text-base text-power"
                      title={common('placeholder')}
                    >
                      *
                    </span>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
          {hasPlaceholder ? (
            <p className="-mt-6 text-xs text-subtle">{tr(copy.statsNote, locale)}</p>
          ) : null}
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {copy.items.map((item, i) => (
            <li
              key={item.icon}
              className={`card-glow reveal flex flex-col gap-4 rounded-2xl p-6 ${i % 2 === 1 ? 'sm:translate-y-8' : ''}`}
            >
              <span className="flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                <Icon name={item.icon} className="size-5" />
              </span>
              <h3 className="text-lg font-semibold text-fg">{tr(item.title, locale)}</h3>
              <p className="text-sm leading-relaxed text-muted">{tr(item.description, locale)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
