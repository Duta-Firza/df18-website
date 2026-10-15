import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { getTranslations } from 'next-intl/server'
import { proseClass } from '@/components/rich-text/prose'
import { RichText, tableOfContents } from '@/components/rich-text/render'
import type { BlockProps } from './types'

export async function RichTextBlock({ data, locale, link }: BlockProps<'richText'>) {
  const doc = tr(data.content, locale)
  const toc = data.toc ? tableOfContents(doc) : []
  const t = await getTranslations({ locale, namespace: 'common' })
  return (
    <Section className="py-14 sm:py-20">
      <Container className={toc.length ? 'grid gap-12 lg:grid-cols-[16rem_minmax(0,1fr)]' : ''}>
        {toc.length ? (
          <nav aria-label={t('toc')} className="hidden lg:block">
            <div className="sticky top-28 flex max-h-[calc(100dvh-8rem)] flex-col gap-3 overflow-y-auto">
              <p className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">{t('toc')}</p>
              <ol className="flex flex-col gap-1.5 border-l border-line text-sm">
                {toc.map((entry) => (
                  <li key={entry.id} className={entry.level === 3 ? 'pl-6' : 'pl-3'}>
                    <a
                      href={`#${entry.id}`}
                      className="block text-muted transition-colors hover:text-fg"
                    >
                      {entry.text}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        ) : null}
        <article className={`${proseClass} ${toc.length ? '' : 'mx-auto max-w-3xl'}`}>
          <RichText doc={doc} resolveLink={link} />
        </article>
      </Container>
    </Section>
  )
}
