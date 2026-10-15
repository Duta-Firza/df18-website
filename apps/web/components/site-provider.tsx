'use client'

import type { Locale } from '@df18/content'
import { useLocale } from 'next-intl'
import { createContext, useCallback, useContext, type ReactNode } from 'react'
import { href } from '@/lib/links'
import type { SiteContext } from '@/lib/site-context'

const Context = createContext<SiteContext | null>(null)

export function SiteProvider({ value, children }: { value: SiteContext; children: ReactNode }) {
  return <Context value={value}>{children}</Context>
}

export function useSiteContext(): SiteContext {
  const ctx = useContext(Context)
  if (!ctx) throw new Error('useSiteContext must be used inside <SiteProvider>')
  return ctx
}

/** Locale- and host-aware link builder for Client Components. */
export function useLink() {
  const ctx = useSiteContext()
  const locale = useLocale() as Locale
  return useCallback(
    (path: string, forLocale: Locale = locale) => href(forLocale, path, ctx),
    [ctx, locale],
  )
}
