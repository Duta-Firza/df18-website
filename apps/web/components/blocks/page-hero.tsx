import { t as tr } from '@df18/content'
import { getTranslations } from 'next-intl/server'
import { HeroVisual } from '@/components/home/hero-visual'
import { DraftNotice, PageHero } from '@/components/solutions/page-hero'
import { Actions } from './actions'
import type { BlockProps } from './types'

export async function PageHeroBlock({
  data,
  locale,
  link,
  crumbs,
}: BlockProps<'pageHero'> & { crumbs: { label: string; href?: string }[] }) {
  const common = await getTranslations({ locale, namespace: 'common' })
  return (
    <PageHero
      crumbs={crumbs}
      eyebrow={data.eyebrow ? tr(data.eyebrow, locale) : undefined}
      title={tr(data.title, locale)}
      lead={data.description ? tr(data.description, locale) : undefined}
      notice={data.draft ? <DraftNotice>{common('draftNotice')}</DraftNotice> : null}
      actions={
        data.actions.length ? (
          <Actions actions={data.actions} locale={locale} link={link} />
        ) : undefined
      }
      aside={
        data.visual === 'emblem' ? <HeroVisual className="hidden max-w-md lg:block" /> : undefined
      }
    />
  )
}
