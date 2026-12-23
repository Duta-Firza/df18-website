import { dimLabels, localeLabels, siteLabels, wibDay, type Scope } from '@df18/analytics'
import { breakdown, overview, realtime } from '@df18/analytics/queries'
import { getAnalyticsSettings } from '@df18/analytics/settings'
import { can } from '@df18/auth/permissions'
import { buttonVariants } from '@df18/ui/components/button'
import { ArrowLeft, Download, Info, Settings, TriangleAlert } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { BreakdownCard, BreakdownTable } from '@/components/analytics/breakdown'
import { FilterBar } from '@/components/analytics/filter-bar'
import { fmtInt, fmtRange } from '@/components/analytics/format'
import { KpiCards } from '@/components/analytics/kpi-cards'
import { RealtimeCard } from '@/components/analytics/realtime-card'
import { TrendChart } from '@/components/analytics/trend-chart'
import { Card, CardHeader, PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { analyticsExportHref, analyticsHref, parseAnalyticsQuery, tabGroupNames, type TabGroup } from '@/lib/analytics-query'

export const metadata: Metadata = { title: 'Statistik Pengunjung' }

const groupTitles: Record<TabGroup, string> = { pages: 'Halaman', sources: 'Sumber trafik', audience: 'Lokasi & teknologi', events: 'Event' }

const scopeText = (scope: Scope) => [scope.site === '*' ? siteLabels['*'] : siteLabels[scope.site], scope.locale === '*' ? localeLabels['*'] : localeLabels[scope.locale]].join(' · ')

function Definitions() {
  return (
    <footer className="flex flex-col gap-2 border-t border-line pt-5 text-xs leading-relaxed text-subtle">
      <p>
        <strong className="font-medium text-muted">Definisi.</strong> <em>Kunjungan</em>: rangkaian aktivitas satu pengunjung dengan jeda kurang dari 30 menit dalam satu hari
        (WIB). <em>Bounce</em>: kunjungan dengan satu tampilan halaman dan waktu aktif kurang dari 10 detik. <em>Pengunjung</em>: jumlah pengunjung unik per hari; untuk rentang
        beberapa hari angkanya dijumlahkan, karena pengenal pengunjung sengaja berganti setiap hari (tanpa cookie, tanpa menyimpan IP), sehingga orang yang sama pada dua hari
        berbeda terhitung dua kali. Waktu aktif hanya dihitung saat tab terlihat.
      </p>
      <p>
        Grafik, KPI, dan tabel membaca ringkasan harian yang diperbarui sekitar setiap 5 menit; kartu Realtime membaca event mentah 30 menit terakhir. Data negara: IP
        Geolocation by{' '}
        <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          DB-IP
        </a>{' '}
        (CC BY 4.0).
      </p>
    </footer>
  )
}

export default async function AnalyticsPage(props: PageProps<'/analytics'>) {
  const staff = await requireStaff({ analytics: ['read'] })
  const today = wibDay(new Date())
  const { query, error } = parseAnalyticsQuery(await props.searchParams, today)
  const canConfigure = can(staff.role, { settings: ['write'] })
  const settings = await getAnalyticsSettings()
  const rangeText = fmtRange(query.range)

  const header = (
    <PageHeader
      title="Statistik Pengunjung"
      description={`Analitik first-party tanpa cookie untuk df18.co.id dan csirt.df18.co.id. ${scopeText(query.scope)}.`}
      actions={
        <>
          <a href={analyticsExportHref(query, 'daily')} download className={buttonVariants({ size: 'sm', variant: 'secondary' })}>
            <Download aria-hidden /> Ekspor CSV harian
          </a>
          {canConfigure ? (
            <Link href="/analytics/settings" className={buttonVariants({ size: 'sm', variant: 'ghost' })}>
              <Settings aria-hidden /> Pengaturan
            </Link>
          ) : null}
        </>
      }
    />
  )
  const notices = (
    <>
      {error ? (
        <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
          {error} Menampilkan 7 hari terakhir.
        </p>
      ) : null}
      {!settings.enabled ? (
        <p className="flex items-start gap-2 rounded-xl border border-power/40 bg-power/10 px-4 py-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-power" aria-hidden />
          <span>
            Analitik sedang dinonaktifkan: kunjungan baru tidak dicatat.{' '}
            {canConfigure ? (
              <Link href="/analytics/settings" className="text-primary hover:underline">
                Buka pengaturan
              </Link>
            ) : (
              'Hubungi admin untuk mengaktifkannya.'
            )}
          </span>
        </p>
      ) : null}
    </>
  )
  const filters = <FilterBar query={query} today={today} rangeText={rangeText} />

  // "Lihat semua": one dimension, up to 500 rows.
  if (query.view) {
    const dim = query.view
    const data = await breakdown(dim, query.range, query.scope, { limit: 500 })
    return (
      <>
        {header}
        {notices}
        {filters}
        <Card>
          <CardHeader
            title={`${dimLabels[dim]} — semua`}
            description={`${rangeText} · ${scopeText(query.scope)} · ${data.total > data.rows.length ? `${fmtInt(data.rows.length)} teratas dari ${fmtInt(data.total)}` : `${fmtInt(data.total)} baris`}`}
            actions={
              <>
                <Link href={analyticsHref(query, { view: null })} className={buttonVariants({ size: 'sm', variant: 'ghost' })}>
                  <ArrowLeft aria-hidden /> Kembali ke ringkasan
                </Link>
                <a href={analyticsExportHref(query, dim)} download className={buttonVariants({ size: 'sm', variant: 'secondary' })}>
                  <Download aria-hidden /> Ekspor CSV
                </a>
              </>
            }
          />
          <BreakdownTable dim={dim} data={data} />
        </Card>
        <Definitions />
      </>
    )
  }

  const [ov, live, ...tables] = await Promise.all([
    overview(query.range, query.scope, { compare: query.compare }),
    realtime(query.scope),
    ...tabGroupNames.map((g) => breakdown(query.tabs[g], query.range, query.scope, { limit: 10 })),
  ])
  const empty = !ov.summary.pageviews && !ov.summary.events
  // Later hours of today have not happened yet: the hourly line stops at the current hour.
  const currentHour = new Date(new Date(live.at).getTime() + 7 * 3_600_000).getUTCHours()
  const last = ov.trend.granularity === 'hour' && query.range.to === today ? currentHour : ov.trend.points.length - 1

  return (
    <>
      {header}
      {notices}
      {filters}
      <KpiCards summary={ov.summary} previous={ov.previous} />
      {ov.previousRange ? <p className="-mt-3 text-xs text-subtle">Perubahan dibandingkan dengan {fmtRange(ov.previousRange)}.</p> : null}

      <Card>
        <CardHeader title="Tren" description={`${rangeText} · ${ov.trend.granularity === 'hour' ? 'per jam' : 'per hari'}`} />
        <div className="p-5">
          {empty ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line px-6 py-12 text-center">
              <Info className="size-5 text-subtle" aria-hidden />
              <p className="font-medium text-fg">Belum ada data untuk periode ini.</p>
              <p className="max-w-md text-sm text-muted">
                Kunjungan diringkas sekitar setiap 5 menit, jadi kunjungan baru muncul di grafik dan tabel dalam beberapa menit. Kartu Realtime membaca event mentah, sehingga
                kunjungan yang sedang berlangsung sudah terlihat di sana.
              </p>
            </div>
          ) : (
            <TrendChart
              granularity={ov.trend.granularity}
              points={ov.trend.points}
              previous={ov.previousTrend?.points ?? null}
              last={last}
              totals={ov.summary}
              previousTotals={ov.previous}
              range={ov.range}
              previousRange={ov.previousRange}
            />
          )}
        </div>
      </Card>
      <RealtimeCard data={live} scopeText={scopeText(query.scope)} />

      {empty ? null : (
        <div className="grid gap-6 lg:grid-cols-2">
          {tabGroupNames.map((g, i) => (
            <BreakdownCard key={g} title={groupTitles[g]} group={g} query={query} data={tables[i]!} />
          ))}
        </div>
      )}
      <Definitions />
    </>
  )
}
