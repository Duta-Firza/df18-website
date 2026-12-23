'use client'

import { buttonVariants } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { ChevronDown, Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import { Icon } from '@/components/icon'
import { useLink } from '@/components/site-provider'
import { ctaEvent } from '@/lib/analytics'
import { routes } from '@/lib/links'
import { pillarTheme } from '@/lib/pillar-theme'
import { LocaleSwitcher } from './locale-switcher'
import type { HeaderNav } from './nav-items'
import { ThemeToggle } from './theme-toggle'

export function MobileNav({ nav }: { nav: HeaderNav }) {
  const link = useLink()
  const pathname = usePathname()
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

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? nav.labels.closeMenu : nav.labels.openMenu}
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
        <nav aria-label={nav.labels.primary} className="flex flex-col gap-1 px-4 py-6">
          {nav.pillars.length ? (
            <p className="px-3 pb-2 font-mono text-xs tracking-widest text-subtle uppercase">
              {nav.labels.solutions}
            </p>
          ) : null}
          {nav.pillars.map((pillar) => (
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
                    href={link(routes.pillar(pillar.key))}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-primary"
                  >
                    {nav.labels.exploreSolutions.replace('{pillar}', pillar.name)}
                  </Link>
                </li>
                {pillar.services.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={link(routes.service(pillar.key, service.slug))}
                      className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          {nav.pillars.length ? <div className="my-4 h-px bg-line" /> : null}
          {nav.links.map((item) => (
            <Link
              key={item.path}
              href={link(item.path)}
              className="rounded-lg px-3 py-3 font-display text-lg font-medium text-fg hover:bg-surface-2"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              href={link(routes.reportIncident)}
              data-analytics={ctaEvent(routes.reportIncident)}
              className={buttonVariants({ variant: 'secondary' })}
            >
              {nav.labels.reportIncident}
            </Link>
            <Link
              href={link(routes.contact)}
              data-analytics={ctaEvent(routes.contact)}
              className={buttonVariants()}
            >
              {nav.labels.contactUs}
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
