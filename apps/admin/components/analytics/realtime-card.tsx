import { DIRECT_KEY, type Realtime } from '@df18/analytics'
import { Sparkline } from '@/components/charts/sparkline'
import { Card, CardHeader } from '@/components/ui/card'
import { AutoRefresh } from './auto-refresh'
import { fmtInt, keyLabel } from './format'

const clock = new Intl.DateTimeFormat('id-ID', { timeStyle: 'medium', timeZone: 'Asia/Jakarta' })

function TopList({ title, unit, items }: { title: string; unit: string; items: { key: string; label: string; value: number }[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="flex items-baseline justify-between gap-3 font-mono text-[11px] tracking-wider text-subtle uppercase">
        <span>{title}</span>
        <span>{unit}</span>
      </p>
      {items.length ? (
        <ul className="flex flex-col divide-y divide-line">
          {items.map((item) => (
            <li key={item.key} className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
              <span className="min-w-0 truncate text-fg" title={item.label}>
                {item.label}
              </span>
              <span className="font-mono tabular-nums text-fg">{fmtInt(item.value)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-1.5 text-sm text-subtle">—</p>
      )}
    </div>
  )
}

/**
 * Last 30 minutes, read straight from raw events (not from the 5-minute rollups), refreshed every
 * 30 seconds while the tab is visible.
 */
export function RealtimeCard({ data, scopeText }: { data: Realtime; scopeText: string }) {
  const minutesAgo = (i: number) => data.perMinute.length - 1 - i
  return (
    <Card>
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span className="relative flex size-2" aria-hidden>
              {data.visitors ? <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/60" /> : null}
              <span className="relative inline-flex size-2 rounded-full bg-success" />
            </span>
            Realtime
          </span>
        }
        description={`30 menit terakhir · ${scopeText} · dari event mentah, tanpa menunggu ringkasan`}
        actions={<AutoRefresh updatedAt={data.at} updatedLabel={`${clock.format(new Date(data.at))} WIB`} />}
      />
      <div className="grid gap-6 p-5 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-sm text-muted">Pengunjung aktif</dt>
              <dd className="font-display text-4xl font-semibold text-fg">{fmtInt(data.visitors)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Tampilan halaman</dt>
              <dd className="font-display text-4xl font-semibold text-fg">{fmtInt(data.pageviews)}</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-1">
            <Sparkline
              values={data.perMinute}
              label={`Tampilan halaman per menit selama 30 menit terakhir: total ${data.pageviews}, tertinggi ${Math.max(0, ...data.perMinute)} per menit.`}
              title={(v, i) => `${minutesAgo(i) === 0 ? 'Menit ini' : `${minutesAgo(i)} menit lalu`}: ${v} tampilan halaman`}
            />
            <p className="flex justify-between text-[11px] text-subtle" aria-hidden>
              <span>30 mnt lalu</span>
              <span>per menit</span>
              <span>sekarang</span>
            </p>
          </div>
        </div>
        {data.visitors ? (
          <>
            <TopList title="Halaman saat ini" unit="Pengunjung" items={data.pages.slice(0, 5).map((p) => ({ key: p.path, label: p.path, value: p.visitors }))} />
            <TopList
              title="Sumber"
              unit="Pengunjung"
              items={data.referrers.map((r) => ({ key: r.ref, label: keyLabel('referrer', r.ref || DIRECT_KEY), value: r.visitors }))}
            />
          </>
        ) : (
          <p className="flex items-center justify-center rounded-lg border border-dashed border-line px-4 py-5 text-center text-sm text-muted lg:col-span-2">
            Tidak ada pengunjung dalam 30 menit terakhir. Kartu ini membaca event mentah secara langsung, jadi kunjungan baru langsung terlihat di sini.
          </p>
        )}
      </div>
    </Card>
  )
}
