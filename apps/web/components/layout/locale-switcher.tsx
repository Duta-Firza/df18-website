'use client'

import { locales } from '@df18/content'
import { cn } from '@df18/ui/lib/cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useLink, useSiteContext } from '@/components/site-provider'
import { canonicalPath } from '@/lib/links'

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations('locale')
  const current = useLocale()
  const link = useLink()
  const path = canonicalPath(usePathname(), useSiteContext())
  return (
    <nav
      aria-label={t('switch')}
      className={cn(
        'flex items-center rounded-lg border border-line p-0.5 font-mono text-xs',
        className,
      )}
    >
      {locales.map((locale) => (
        <Link
          key={locale}
          href={link(path, locale)}
          hrefLang={locale}
          lang={locale}
          aria-label={t(locale)}
          aria-current={locale === current ? 'true' : undefined}
          className={cn(
            'rounded-md px-2 py-1 uppercase transition-colors',
            locale === current ? 'bg-surface-2 text-fg' : 'text-subtle hover:text-fg',
          )}
        >
          {locale}
        </Link>
      ))}
    </nav>
  )
}
