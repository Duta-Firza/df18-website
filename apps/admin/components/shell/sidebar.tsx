'use client'

import { Logo } from '@df18/ui/components/logo'
import { cn } from '@df18/ui/lib/cn'
import {
  BadgeCheck,
  ChartColumn,
  ChartLine,
  FileText,
  FolderTree,
  Handshake,
  Image,
  Inbox,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageSquareText,
  Newspaper,
  Rss,
  ScrollText,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Timer,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import type { NavGroup } from './nav'

const icons: Record<string, LucideIcon> = {
  'layout-dashboard': LayoutDashboard,
  'file-text': FileText,
  layers: Layers,
  newspaper: Newspaper,
  image: Image,
  handshake: Handshake,
  'badge-check': BadgeCheck,
  'shield-check': ShieldCheck,
  rss: Rss,
  settings: Settings,
  inbox: Inbox,
  'life-buoy': LifeBuoy,
  'folder-tree': FolderTree,
  'message-square-text': MessageSquareText,
  'chart-column': ChartColumn,
  'chart-line': ChartLine,
  'sliders-horizontal': SlidersHorizontal,
  timer: Timer,
  users: Users,
  'scroll-text': ScrollText,
}

export function Sidebar({ groups, badges }: { groups: NavGroup[]; badges: Record<string, number> }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const matches = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))
  // Nested items (/tickets vs /tickets/categories): only the most specific match is active.
  const hrefs = groups.flatMap((g) => g.items.map((i) => i.href))
  const active = (href: string) => matches(href) && !hrefs.some((h) => h !== href && h.startsWith(`${href}/`) && matches(h))

  const nav = (
    <nav aria-label="Navigasi admin" className="flex flex-col gap-6 px-3 py-4">
      {groups.map((group, i) => (
        <div key={i} className="flex flex-col gap-1">
          {group.label ? <p className="px-3 pb-1 font-mono text-[10px] tracking-[0.2em] text-subtle uppercase">{group.label}</p> : null}
          {group.items.map((item) => {
            const Icon = icons[item.icon] ?? FileText
            const badge = badges[item.href]
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active(item.href) ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                  active(item.href) ? 'bg-primary/10 font-medium text-fg' : 'text-muted hover:bg-surface-2 hover:text-fg',
                )}
              >
                <Icon className={cn('size-4', active(item.href) && 'text-primary')} aria-hidden />
                <span className="flex-1">{item.label}</span>
                {badge ? <span className="rounded-full bg-danger px-1.5 font-mono text-[10px] text-white">{badge}</span> : null}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed top-3 left-3 z-40 inline-flex size-9 items-center justify-center rounded-lg border border-line bg-surface lg:hidden"
        aria-label="Buka menu"
      >
        <Menu className="size-4" />
      </button>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between gap-3 border-b border-line px-5">
          <Link href="/" className="flex items-center gap-3">
            <Logo className="h-8 w-auto" />
            <span className="border-l border-line pl-3 font-mono text-[10px] tracking-[0.2em] text-subtle uppercase">Admin</span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} className="lg:hidden" aria-label="Tutup menu">
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{nav}</div>
      </aside>
      {open ? <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden /> : null}
    </>
  )
}
