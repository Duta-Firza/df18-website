'use client'

import { staffAuthClient } from '@df18/auth/staff-client'
import { ExternalLink, LogOut, Moon, Sun, UserRound } from 'lucide-react'
import Link from 'next/link'

export function UserMenu({ name, email, roleLabel, webUrl }: { name: string; email: string; roleLabel: string; webUrl: string }) {
  const toggleTheme = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'light' ? 'dark' : 'light'
    root.dataset.theme = next
    try {
      localStorage.setItem('df18-admin-theme', next)
    } catch {}
  }
  return (
    <div className="flex items-center gap-2">
      <a href={webUrl} target="_blank" rel="noopener" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted hover:text-fg sm:inline-flex">
        Lihat situs <ExternalLink className="size-3.5" aria-hidden />
      </a>
      <button type="button" onClick={toggleTheme} aria-label="Ganti tema" className="inline-flex size-9 items-center justify-center rounded-lg border border-line text-muted hover:text-fg">
        <Sun className="hidden size-4 dark:block" aria-hidden />
        <Moon className="size-4 dark:hidden" aria-hidden />
      </button>
      <details className="relative">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-2.5 py-1.5 [&::-webkit-details-marker]:hidden">
          <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
            {name.slice(0, 1).toUpperCase()}
          </span>
          <span className="hidden text-left text-xs leading-tight sm:block">
            <span className="block font-medium text-fg">{name}</span>
            <span className="block text-subtle">{roleLabel}</span>
          </span>
        </summary>
        <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-line-strong bg-elevated p-1.5 shadow-2xl">
          <p className="truncate px-3 py-2 text-xs text-subtle">{email}</p>
          <Link href="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface-2">
            <UserRound className="size-4" aria-hidden /> Profil & keamanan
          </Link>
          <button
            type="button"
            onClick={async () => {
              await staffAuthClient.signOut()
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load so the session change reaches every server component and the router cache resets
              window.location.assign('/login')
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-surface-2"
          >
            <LogOut className="size-4" aria-hidden /> Keluar
          </button>
        </div>
      </details>
    </div>
  )
}
