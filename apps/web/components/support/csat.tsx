import type { Locale } from '@df18/content'
import type { Csat } from '@df18/ticketing'
import { cn } from '@df18/ui/lib/cn'
import { Star } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { MessageBody } from './ticket-thread'

/** The customer's rating after submitting it ("You rated 4/5 — thank you"). */
export async function CsatThanks({ csat, locale }: { csat: Csat; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'support.csat' })
  return (
    <div className="flex flex-col gap-4">
      <h2 id="csat-title" className="text-xl font-semibold text-fg">
        {t('thanksTitle')}
      </h2>
      <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
        <span className="flex" aria-hidden>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={cn(
                'size-5',
                n <= csat.rating ? 'fill-power text-power' : 'text-line-strong',
              )}
            />
          ))}
        </span>
        <span>{t('rated', { rating: csat.rating })}</span>
      </p>
      {csat.comment ? (
        <figure className="flex flex-col gap-2 rounded-xl border border-line bg-surface-2/50 px-4 py-3">
          <figcaption className="font-mono text-[11px] tracking-[0.15em] text-subtle uppercase">
            {t('yourComment')}
          </figcaption>
          <blockquote>
            <MessageBody text={csat.comment} />
          </blockquote>
        </figure>
      ) : null}
    </div>
  )
}
