'use client'

import { useLayoutEffect, useSyncExternalStore } from 'react'

const subscribe = () => () => {}

const applyTheme = (storageKey: string) => {
  try {
    const stored = localStorage.getItem(storageKey)
    document.documentElement.dataset.theme = stored === 'dark' ? 'dark' : 'light'
  } catch {
    // Storage blocked: keep the light default.
  }
}

/**
 * Applies the stored theme (`dark`, or the `light` default) before first paint.
 *
 * The script only exists in the server HTML. When React builds the tree on the client (e.g. a 404
 * boundary) it renders nothing — a client-created script never runs and React warns about it — and
 * re-applies the theme before paint instead, since that render resets `<html data-theme>`.
 */
export function ThemeScript({ storageKey, nonce }: { storageKey: string; nonce?: string }) {
  // Server snapshot during SSR and hydration, client snapshot on a client-only render.
  const clientOnly = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  useLayoutEffect(() => applyTheme(storageKey), [storageKey])
  if (clientOnly) return null
  // Same logic as applyTheme, kept as literal source so minification cannot change it.
  const code = `(function(k){try{var t=localStorage.getItem(k);document.documentElement.dataset.theme=t==='dark'?'dark':'light'}catch(e){}})(${JSON.stringify(storageKey)})`
  return <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />
}
