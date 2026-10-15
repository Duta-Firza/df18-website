'use client'

import { cn } from '@df18/ui/lib/cn'
import { ArrowRight, ArrowUpRight, ChevronDown, Siren } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '@/components/icon'
import { useLink, useSiteContext } from '@/components/site-provider'
import { canonicalPath, routes } from '@/lib/links'
import { pillarTheme } from '@/lib/pillar-theme'
import type { HeaderNav } from './nav-items'

export function DesktopNav({ nav }: { nav: HeaderNav }) {
  const link = useLink()
  const ctx = useSiteContext()
  const pathname = canonicalPath(usePathname(), ctx)
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // A mouse click right after hover-open shouldn't immediately close the panel again.
  const hoverOpenedAt = useRef(0)

  // Close on navigation.
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const show = () => {
    clearTimeout(closeTimer.current)
    if (!open) hoverOpenedAt.current = Date.now()
    setOpen(true)
  }
  const hide = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), 140)
  }
  const toggle = () => {
    if (Date.now() - hoverOpenedAt.current < 500) return
    setOpen((v) => !v)
  }

  const isActive = (path: string) =>
    path === routes.csirt ? pathname === path : pathname.startsWith(path)
  const itemClass = (active: boolean) =>
    cn(
      'relative inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors',
      active ? 'text-fg' : 'text-muted hover:text-fg',
    )

  return (
    <div ref={rootRef} className="hidden lg:block">
      <nav aria-label={nav.labels.primary} className="flex items-center gap-0.5">
        {nav.pillars.length ? (
          <div
            onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
            onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
          >
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={toggle}
              className={itemClass(open || pathname.startsWith(routes.solutions))}
            >
              {nav.labels.solutions}
              <ChevronDown
                aria-hidden
                className={cn('size-3.5 transition-transform', open && 'rotate-180')}
              />
            </button>
          </div>
        ) : null}
        {nav.links.map((item) => (
          <Link
            key={item.path}
            href={link(item.path)}
            aria-current={isActive(item.path) ? 'page' : undefined}
            className={cn(itemClass(isActive(item.path)), item.wide && 'hidden xl:inline-flex')}
          >
            {item.label}
            {item.external ? <ArrowUpRight className="size-3 text-subtle" aria-hidden /> : null}
          </Link>
        ))}
      </nav>

      {nav.pillars.length ? (
        <div
          id={panelId}
          hidden={!open}
          onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
          onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
          className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-2xl"
        >
          <div className="bg-line-grid absolute inset-0 mask-fade-b opacity-60" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl grid-cols-[repeat(3,minmax(0,1fr))_17rem] gap-6 px-8 py-8">
            {nav.pillars.map((pillar) => {
              const theme = pillarTheme[pillar.key]
              return (
                <div key={pillar.key} className="flex flex-col gap-4">
                  <Link
                    href={link(routes.pillar(pillar.key))}
                    className="group -m-2 flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-surface-2"
                  >
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-xl border',
                        theme.border,
                        theme.bg,
                        theme.text,
                      )}
                    >
                      <Icon name={pillar.icon} className="size-5" />
                    </span>
                    <span>
                      <span className="block font-display text-base font-semibold text-fg">
                        {pillar.name}
                      </span>
                      <span className="block text-xs text-muted">{pillar.tagline}</span>
                    </span>
                  </Link>
                  <ul className="flex flex-col gap-0.5 border-l border-line pl-3">
                    {pillar.services.map((service) => (
                      <li key={service.slug}>
                        <Link
                          href={link(routes.service(pillar.key, service.slug))}
                          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
                        >
                          <Icon
                            name={service.icon}
                            className={cn('size-3.5 shrink-0', theme.text)}
                          />
                          {service.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-bg/60 p-5">
              <div className="flex flex-col gap-2">
                <span className="flex size-9 items-center justify-center rounded-lg bg-danger/10 text-danger">
                  <Siren className="size-4" aria-hidden />
                </span>
                <p className="font-display font-semibold text-fg">DF18-CSIRT</p>
                <p className="text-sm text-muted">{nav.labels.reportIncident} — 24/7</p>
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  href={link(routes.reportIncident)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  {nav.labels.reportIncident} <ArrowRight className="size-3.5" aria-hidden />
                </Link>
                <Link
                  href={link(routes.solutions)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg"
                >
                  {nav.labels.allSolutions} <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
