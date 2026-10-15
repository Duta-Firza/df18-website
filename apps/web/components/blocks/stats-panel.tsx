import { t as tr, type Locale, type Stat } from '@df18/content'
import { getTranslations } from 'next-intl/server'
import { ALLOW_INDEXING } from '@/lib/env'

/** Key-figures panel. Placeholder figures show only in review builds, never once the site is live (ALLOW_INDEXING). */
export async function StatsPanel({
  stats,
  locale,
  note,
}: {
  stats: Stat[]
  locale: Locale
  note?: string
}) {
  const common = await getTranslations({ locale, namespace: 'common' })
  const visible = ALLOW_INDEXING ? stats.filter((s) => !s.placeholder) : stats
  if (!visible.length) return null
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        {visible.map((stat) => (
          <div key={tr(stat.label, 'id')} className="flex flex-col gap-1 bg-surface p-5 sm:p-6">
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
      {note && visible.some((s) => s.placeholder) ? (
        <p className="text-xs text-subtle">{note}</p>
      ) : null}
    </div>
  )
}
