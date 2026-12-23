import { t as tr, type Locale } from '@df18/content'
import type { BlockData } from '@df18/content/blocks'
import { buttonVariants } from '@df18/ui/components/button'
import { ArrowRight, FileText, Siren } from 'lucide-react'
import Link from 'next/link'
import { ctaEvent } from '@/lib/analytics'

type Action = BlockData<'pageHero'>['actions'][number]

/**
 * Renders CMS link buttons; internal paths go through the locale/host-aware linker. Each button
 * carries an analytics click name derived from its href (`/contact` → `cta_contact`).
 */
export function Actions({
  actions,
  locale,
  link,
  size = 'lg',
}: {
  actions: Action[]
  locale: Locale
  link: (path: string) => string
  size?: 'md' | 'lg'
}) {
  if (!actions.length) return null
  return (
    <div className="flex flex-wrap gap-3">
      {actions.map((action, i) => {
        const url = link(action.href)
        const external = /^https?:/.test(url) && !url.startsWith('/')
        const label = tr(action.label, locale)
        const icon =
          action.variant === 'danger' ? (
            <Siren aria-hidden />
          ) : action.href.includes('rfc2350') ? (
            <FileText aria-hidden />
          ) : null
        const className = buttonVariants({ variant: action.variant, size })
        const event = ctaEvent(action.href)
        const content = (
          <>
            {icon}
            {label}
            {action.variant === 'primary' ? (
              <ArrowRight
                className="transition-transform group-hover/btn:translate-x-0.5"
                aria-hidden
              />
            ) : null}
          </>
        )
        return url.startsWith('/') ? (
          <Link key={i} href={url} className={className} data-analytics={event}>
            {content}
          </Link>
        ) : (
          <a
            key={i}
            href={url}
            className={className}
            data-analytics={event}
            {...(external ? { rel: 'noopener' } : {})}
          >
            {content}
          </a>
        )
      })}
    </div>
  )
}
