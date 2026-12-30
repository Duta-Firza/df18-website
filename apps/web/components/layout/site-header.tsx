import { t as tr } from '@df18/content'
import { buttonVariants } from '@df18/ui/components/button'
import { StatusDot } from '@df18/ui/components/eyebrow'
import { Logo } from '@df18/ui/components/logo'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ctaEvent } from '@/lib/analytics'
import { getSettings, getSolutionsNav } from '@/lib/data'
import { href, routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { DesktopNav } from './desktop-nav'
import { LocaleSwitcher } from './locale-switcher'
import { MobileNav } from './mobile-nav'
import type { HeaderNav } from './nav-items'
import { ThemeToggle } from './theme-toggle'

export async function SiteHeader() {
  const { locale, ctx, link } = await getLinker()
  const t = await getTranslations({ locale, namespace: 'nav' })
  const isCsirt = ctx.site === 'csirt'

  const pillars = isCsirt
    ? []
    : (await getSolutionsNav()).map((p) => ({
        key: p.key,
        icon: p.icon,
        name: tr(p.name, locale),
        tagline: tr(p.tagline, locale),
        services: p.services.map((s) => ({ slug: s.slug, icon: s.icon, name: tr(s.name, locale) })),
      }))

  const settings = await getSettings()
  // Header links come from Site Settings (admin); fall back to the built-in defaults.
  const configured = settings.navigation?.[ctx.site] ?? []
  const fallback = isCsirt
    ? [
        { label: t('csirtHome'), path: routes.csirt },
        { label: 'RFC 2350', path: routes.rfc2350 },
        { label: t('threatFeed'), path: routes.threatFeed },
        { label: 'DF18.co.id', path: '/' },
      ]
    : [
        { label: t('about'), path: routes.about },
        { label: t('csirt'), path: routes.csirt },
        { label: t('insights'), path: routes.insights },
        { label: t('threatIntel'), path: routes.threatIntel },
        { label: t('trust'), path: routes.trust },
      ]
  const items = configured.length ? configured.map((i) => ({ label: tr(i.label, locale), path: i.path })) : fallback

  const nav: HeaderNav = {
    site: ctx.site,
    pillars,
    links: items.map((item, i) => ({
      ...item,
      // Links to the other host get an "external" arrow; extra items hide below xl to keep the bar on one line.
      external: /^https?:/.test(href(locale, item.path, ctx)),
      wide: !isCsirt && i >= 4,
    })),
    labels: {
      solutions: t('solutions'),
      primary: t('primary'),
      reportIncident: t('reportIncident'),
      allSolutions: t('allSolutions'),
      exploreSolutions: t.raw('exploreSolutions') as string,
      openMenu: t('openMenu'),
      closeMenu: t('closeMenu'),
      contactUs: t('contactUs'),
    },
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line [--header-h:4.25rem]">
      {/* Glass lives on a background layer: backdrop-filter on <header> itself would trap the fixed mobile drawer. */}
      <div aria-hidden className="glass absolute inset-0 -z-10" />
      <div className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {isCsirt ? (
          // The DF18 logo always leads to the corporate site (absolute URL from the CSIRT host);
          // the CSIRT label next to it leads to the CSIRT home.
          <div className="flex shrink-0 items-center gap-3">
            <Link href={link('/')} aria-label="DF18 — df18.co.id">
              <Logo className="h-9 w-auto sm:h-10" />
            </Link>
            <Link
              href={link(routes.csirt)}
              aria-label="DF18-CSIRT"
              className="border-l border-line pl-3 font-mono text-xs leading-tight font-semibold tracking-[0.2em] text-danger uppercase"
            >
              CSIRT
            </Link>
          </div>
        ) : (
          <Link href={link('/')} className="flex shrink-0 items-center gap-3" aria-label="DF18">
            <Logo className="h-9 w-auto sm:h-10" />
            <span className="hidden border-l border-line pl-3 font-mono text-[10px] leading-tight tracking-[0.2em] text-subtle uppercase xl:block">
              PT Duta
              <br />
              Firza Mulia
            </span>
          </Link>
        )}
        <DesktopNav nav={nav} />
        <div className="ml-auto flex items-center gap-2">
          <LocaleSwitcher className="hidden sm:flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          <Link
            href={link(routes.reportIncident)}
            data-analytics={ctaEvent(routes.reportIncident)}
            className={buttonVariants({
              variant: isCsirt ? 'danger' : 'secondary',
              size: 'sm',
              className: 'hidden md:inline-flex',
            })}
          >
            {isCsirt ? null : <StatusDot tone="danger" />}
            {t('reportIncident')}
          </Link>
          {isCsirt ? null : (
            <Link
              href={link(routes.contact)}
              data-analytics={ctaEvent(routes.contact)}
              className={buttonVariants({ size: 'sm', className: 'hidden sm:inline-flex' })}
            >
              {t('contactUs')}
            </Link>
          )}
          <MobileNav nav={nav} />
        </div>
      </div>
    </header>
  )
}
