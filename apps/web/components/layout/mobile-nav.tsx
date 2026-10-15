'use client'

import type { Locale } from '@df18/content'
import { buttonVariants } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { ChevronDown, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useState } from 'react'
import { Icon } from '@/components/icon'
import type { SolutionsNav } from '@/lib/content'
import { href, routes, stripLocale } from '@/lib/links'
import { pillarTheme } from '@/lib/pillar-theme'
import { LocaleSwitcher } from './locale-switcher'
import { ThemeToggle } from './theme-toggle'

export function MobileNav({ locale, solutions }: { locale: Locale; solutions: SolutionsNav }) {
  const t = useTranslations('nav')
  const pathname = stripLocale(usePathname())
  const [open, setOpen] = useState(false)
  const panelId = useId()

  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const links = [
    { label: t('about'), path: routes.about },
    { label: t('csirt'), path: routes.csirt },
    { label: t('insights'), path: routes.insights },
    { label: t('trust'), path: routes.trust },
    { label: t('contact'), path: routes.contact },
  ]

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t('closeMenu') : t('openMenu')}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-9 items-center justify-center rounded-lg border border-line text-fg"
      >
        {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="fixed inset-x-0 top-[var(--header-h)] bottom-0 z-40 overflow-y-auto border-t border-line bg-bg"
      >
        <nav aria-label={t('primary')} className="flex flex-col gap-1 px-4 py-6">
          <p className="px-3 pb-2 font-mono text-xs tracking-widest text-subtle uppercase">
            {t('solutions')}
          </p>
          {solutions.map((pillar) => (
            <details key={pillar.key} className="group rounded-xl border border-line bg-surface">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-3 [&::-webkit-details-marker]:hidden">
                <span
                  className={cn(
                    'flex size-9 items-center justify-center rounded-lg',
                    pillarTheme[pillar.key].bg,
                    pillarTheme[pillar.key].text,
                  )}
                >
                  <Icon name={pillar.icon} className="size-4" />
                </span>
                <span className="flex-1">
                  <span className="block font-display font-semibold">{pillar.name}</span>
                  <span className="block text-xs text-muted">{pillar.tagline}</span>
                </span>
                <ChevronDown
                  className="size-4 text-subtle transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <ul className="flex flex-col border-t border-line p-2">
                <li>
                  <Link
                    href={href(locale, routes.pillar(pillar.key))}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-primary"
                  >
                    {t('exploreSolutions', { pillar: pillar.name })}
                  </Link>
                </li>
                {pillar.services.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={href(locale, routes.service(pillar.key, service.slug))}
                      className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <div className="my-4 h-px bg-line" />
          {links.map((link) => (
            <Link
              key={link.path}
              href={href(locale, link.path)}
              className="rounded-lg px-3 py-3 font-display text-lg font-medium text-fg hover:bg-surface-2"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              href={href(locale, routes.reportIncident)}
              className={buttonVariants({ variant: 'secondary' })}
            >
              {t('reportIncident')}
            </Link>
            <Link href={href(locale, routes.contact)} className={buttonVariants()}>
              {t('contactUs')}
            </Link>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </div>
  )
}
