import { t as tr, type Locale } from '@df18/content'
import { home, postureLinks } from '@df18/content/fixtures'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

const groups = ['protocol', 'vulnerability', 'performance'] as const

export async function PostureSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home' })
  const common = await getTranslations({ locale, namespace: 'common' })
  const copy = home.posture
  return (
    <Section className="border-y border-line bg-surface/40">
      <div aria-hidden className="bg-dot-grid absolute inset-0 mask-fade-y" />
      <Container className="relative flex flex-col gap-12">
        <SectionHeading
          eyebrow={tr(copy.eyebrow, locale)}
          title={tr(copy.title, locale)}
          description={tr(copy.description, locale)}
        />
        <div className="grid gap-8 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group} className="flex flex-col gap-3">
              <h3 className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">
                {tr(copy.groups[group]!, locale)}
              </h3>
              <ul className="flex flex-col gap-2">
                {postureLinks
                  .filter((link) => link.group === group)
                  .map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card-glow group flex items-center gap-4 rounded-2xl p-3 pr-4"
                      >
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-plate p-1.5">
                          {link.logo ? (
                            <Image
                              src={link.logo}
                              alt=""
                              width={64}
                              height={64}
                              className="max-h-full w-auto object-contain"
                            />
                          ) : (
                            <ShieldCheck className="size-5 text-brand-blue" aria-hidden />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-fg">
                            {link.name}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {tr(link.description, locale)}
                          </span>
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[11px] text-subtle transition-colors group-hover:text-primary">
                          <span className="hidden sm:inline">{t('runTest')}</span>
                          <ArrowUpRight className="size-3.5" aria-hidden />
                        </span>
                        <span className="sr-only">({common('external')})</span>
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  )
}
