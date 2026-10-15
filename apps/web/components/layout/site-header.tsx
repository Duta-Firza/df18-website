import type { Locale } from '@df18/content'
import { buttonVariants } from '@df18/ui/components/button'
import { StatusDot } from '@df18/ui/components/eyebrow'
import { Logo } from '@df18/ui/components/logo'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { getSolutionsNav } from '@/lib/content'
import { href, routes } from '@/lib/links'
import { DesktopNav } from './desktop-nav'
import { LocaleSwitcher } from './locale-switcher'
import { MobileNav } from './mobile-nav'
import { ThemeToggle } from './theme-toggle'

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' })
  const solutions = getSolutionsNav(locale)
  return (
    <header className="sticky top-0 z-50 border-b border-line [--header-h:4.25rem]">
      {/* Glass lives on a background layer: backdrop-filter on <header> itself would trap the fixed mobile drawer. */}
      <div aria-hidden className="glass absolute inset-0 -z-10" />
      <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        <Link
          href={href(locale, '/')}
          className="flex shrink-0 items-center gap-3"
          aria-label="DF18 — beranda"
        >
          <Logo className="h-9 w-auto sm:h-10" />
          <span className="hidden border-l border-line pl-3 font-mono text-[10px] leading-tight tracking-[0.2em] text-subtle uppercase xl:block">
            PT Duta
            <br />
            Firza Mulia
          </span>
        </Link>
        <DesktopNav locale={locale} solutions={solutions} />
        <div className="ml-auto flex items-center gap-2">
          <LocaleSwitcher className="hidden sm:flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          <Link
            href={href(locale, routes.reportIncident)}
            className={buttonVariants({
              variant: 'secondary',
              size: 'sm',
              className: 'hidden md:inline-flex',
            })}
          >
            <StatusDot tone="danger" />
            {t('reportIncident')}
          </Link>
          <Link
            href={href(locale, routes.contact)}
            className={buttonVariants({ size: 'sm', className: 'hidden sm:inline-flex' })}
          >
            {t('contactUs')}
          </Link>
          <MobileNav locale={locale} solutions={solutions} />
        </div>
      </div>
    </header>
  )
}
