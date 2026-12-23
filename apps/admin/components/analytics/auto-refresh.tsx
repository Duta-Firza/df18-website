'use client'

import { cn } from '@df18/ui/lib/cn'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useTransition } from 'react'

/**
 * Re-renders the current route (server components re-query) every `seconds` while the tab is
 * visible; a hidden tab catches up as soon as it becomes visible again. Shows the server time of the
 * last update. No inline scripts or styles (strict CSP).
 */
export function AutoRefresh({ seconds = 30, updatedAt, updatedLabel }: { seconds?: number; updatedAt: string; updatedLabel: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const last = useRef(0)

  useEffect(() => {
    last.current = Date.now()
    const refresh = () => {
      last.current = Date.now()
      start(() => router.refresh())
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh()
    }, seconds * 1000)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - last.current >= seconds * 1000) refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [router, seconds])

  return (
    <p className="flex items-center gap-2 text-xs text-subtle" aria-live="off">
      <span className={cn('size-1.5 rounded-full', pending ? 'animate-pulse bg-primary' : 'bg-success')} aria-hidden />
      <span>
        Diperbarui <time dateTime={updatedAt}>{updatedLabel}</time> · otomatis tiap {seconds} detik
      </span>
    </p>
  )
}
