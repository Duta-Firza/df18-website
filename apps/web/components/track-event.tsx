'use client'

import { useEffect } from 'react'
import { track, type AnalyticsEventName, type AnalyticsProps } from '@/lib/analytics'

/**
 * Sends a custom event when a server-rendered confirmation is shown (e.g. the ticket page after
 * `?created=1`). Counted once per history entry: the entry's state remembers it, so reloading the
 * page or coming back to it doesn't count again (no cookies or web storage involved).
 */
export function TrackEvent<K extends AnalyticsEventName>({
  name,
  props,
}: {
  name: K
  props?: AnalyticsProps<K>
}) {
  useEffect(() => {
    const key = `df18a:${name}`
    const state: Record<string, unknown> | null = window.history.state
    if (state?.[key]) return
    window.history.replaceState({ ...state, [key]: 1 }, '')
    ;(track as (name: string, props?: unknown) => void)(name, props)
  }, [name, props])
  return null
}
