import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { getPostureLinks } from '@/lib/data'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

const groups = ['protocol', 'vulnerability', 'performance'] as const

export async function PostureBlock({ data, locale }: BlockProps<'posture'>) {
  const [t, common, links] = await Promise.all([
    getTranslations({ locale, namespace: 'home' }),
    getTranslations({ locale, namespace: 'common' }),
    getPostureLinks(),
  ])
  if (!links.length) return null
  return (
    <Section className="border-y border-line bg-surface/40">
      <div aria-hidden className="bg-dot-grid absolute inset-0 mask-fade-y" />
      <Container className="relative flex flex-col gap-12">
        <BlockHeading data={data} locale={locale} />
        <div className="grid gap-8 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group} className="flex flex-col gap-3">
              <h3 className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">
                {tr(data.groups[group], locale)}
              </h3>
              <ul className="flex flex-col gap-2">
                {links
                  .filter((l) => l.group === group)
                  .map((l) => (
                    <li key={l.name}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card-glow group flex items-center gap-4 rounded-2xl p-3 pr-4"
                      >
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-plate p-1.5">
                          {l.logo ? (
                            <Image
                              src={l.logo}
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
                            {l.name}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {tr(l.description, locale)}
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
