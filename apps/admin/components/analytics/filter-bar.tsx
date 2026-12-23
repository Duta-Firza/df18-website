'use client'

import { localeLabels, presetLabels, presets, siteLabels, type LocaleFilter, type SiteFilter } from '@df18/analytics'
import { buttonVariants } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition, type FormEvent } from 'react'
import { Input, Select } from '@/components/ui/field'
import { analyticsHref, analyticsSearch, DEFAULT_PRESET, MAX_ANALYTICS_DAYS, tabGroupNames, type AnalyticsQuery, type QueryPatch } from '@/lib/analytics-query'

/**
 * Period presets, custom from–to range, site, language and the comparison toggle. Everything is URL
 * state: a plain GET form (works without JavaScript); with JavaScript, selects and the toggle apply at
 * once and the URL keeps only non-default values.
 */
export function FilterBar({ query, today, rangeText }: { query: AnalyticsQuery; today: string; rangeText: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const go = (patch: QueryPatch) => start(() => router.push(analyticsHref(query, patch), { scroll: false }))

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const from = String(f.get('from') ?? '').trim()
    const to = String(f.get('to') ?? '').trim()
    // Invalid or half-filled ranges go to the server as-is, which explains what is wrong; clearing
    // both dates returns to the preset.
    go(from || to ? { range: { from, to } } : { preset: query.preset ?? DEFAULT_PRESET })
  }
  // Keep the other state when the form is submitted without JavaScript.
  const keep = analyticsSearch(query)

  return (
    <section aria-label="Filter" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Periode cepat" className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <Link
              key={p}
              href={analyticsHref(query, { preset: p })}
              scroll={false}
              prefetch={false}
              aria-current={query.preset === p ? 'true' : undefined}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-sm transition-colors',
                query.preset === p ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:border-line-strong hover:text-fg',
              )}
            >
              {presetLabels[p]}
            </Link>
          ))}
        </nav>
        <p className="flex items-center gap-2 text-xs text-subtle" aria-live="polite">
          {pending ? <Loader2 className="size-3.5 animate-spin text-primary" aria-label="Memuat" /> : null}
          {rangeText} · {query.days} hari (WIB)
        </p>
      </div>
      <form method="get" action="/analytics" onSubmit={onSubmit} className="flex flex-wrap items-end gap-x-3 gap-y-2">
        {query.preset ? <input type="hidden" name="period" value={query.preset} /> : null}
        {tabGroupNames.map((g) => (keep.get(g) ? <input key={g} type="hidden" name={g} value={keep.get(g)!} /> : null))}
        {query.view ? <input type="hidden" name="view" value={query.view} /> : null}
        <label className="flex flex-col gap-1 text-xs text-subtle">
          Situs
          <Select name="site" defaultValue={query.scope.site} key={`site-${query.scope.site}`} onChange={(e) => go({ site: e.target.value as SiteFilter })} className="w-auto py-1.5">
            {(Object.keys(siteLabels) as SiteFilter[]).map((s) => (
              <option key={s} value={s}>
                {siteLabels[s]}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-subtle">
          Bahasa
          <Select name="locale" defaultValue={query.scope.locale} key={`locale-${query.scope.locale}`} onChange={(e) => go({ locale: e.target.value as LocaleFilter })} className="w-auto py-1.5">
            {(Object.keys(localeLabels) as LocaleFilter[]).map((l) => (
              <option key={l} value={l}>
                {l === '*' ? 'Semua' : l.toUpperCase()}
              </option>
            ))}
          </Select>
        </label>
        <fieldset className="flex flex-wrap items-end gap-2">
          <legend className="sr-only">Rentang tanggal khusus (maks. {MAX_ANALYTICS_DAYS} hari)</legend>
          <label className="flex flex-col gap-1 text-xs text-subtle">
            Dari
            <Input type="date" name="from" defaultValue={query.preset ? '' : query.range.from} max={today} className="w-auto py-1.5" key={`from-${query.range.from}-${query.preset}`} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-subtle">
            Sampai
            <Input type="date" name="to" defaultValue={query.preset ? '' : query.range.to} max={today} className="w-auto py-1.5" key={`to-${query.range.to}-${query.preset}`} />
          </label>
          <button type="submit" className={buttonVariants({ size: 'sm', variant: query.preset ? 'secondary' : 'primary', className: 'h-[34px]' })}>
            Terapkan
          </button>
        </fieldset>
        <label className="inline-flex h-[34px] items-center gap-2 text-sm text-fg sm:ml-auto">
          <input type="hidden" name="compare" value="0" />
          <input
            type="checkbox"
            name="compare"
            value="1"
            defaultChecked={query.compare}
            key={`compare-${query.compare}`}
            onChange={(e) => go({ compare: e.target.checked })} className="size-4 accent-[var(--primary)]" />
          Bandingkan dengan periode sebelumnya
        </label>
      </form>
    </section>
  )
}
