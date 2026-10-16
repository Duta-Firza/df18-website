import { cn } from '@df18/ui/lib/cn'
import { describeTarget, formatDuration, type BusinessCalendar, type SlaTimerView, type SlaView, type TicketStatus } from '@df18/ticketing'
import { Star } from 'lucide-react'
import { Card, Pill } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'
import { clockLabel, slaModeLabel, timerStateLabel, wib, type SlaClock } from './sla'

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary'

const BAR = 280

/** Share of the target used; SVG attributes only (no inline styles under the CSP). */
function UsageBar({ percent, tone }: { percent: number; tone: Tone }) {
  const width = Math.max(0, Math.min(100, percent)) * (BAR / 100)
  const fill = { danger: 'fill-danger', warning: 'fill-power', success: 'fill-success', primary: 'fill-primary', neutral: 'fill-subtle' }[tone]
  return (
    <svg viewBox={`0 0 ${BAR} 6`} className="h-auto w-full" role="img" aria-label={`${percent}% dari target terpakai`}>
      <rect width={BAR} height={6} rx={3} className="fill-surface-2" />
      {width > 0 ? <rect width={Math.max(width, 6)} height={6} rx={3} className={fill} /> : null}
    </svg>
  )
}

function Clock({
  clock,
  timer,
  mode,
  calendar,
  status,
  warnPercent,
}: {
  clock: SlaClock
  timer: SlaTimerView
  mode: SlaView['mode']
  calendar: BusinessCalendar
  status: TicketStatus
  warnPercent: number
}) {
  const { state } = timer
  const tone: Tone =
    state === 'breached' || state === 'met_late'
      ? 'danger'
      : state === 'met'
        ? 'success'
        : state === 'paused'
          ? 'neutral'
          : timer.percent >= warnPercent
            ? 'warning'
            : 'primary'
  const used = formatDuration(timer.elapsedMs)
  const lines: { text: string; className?: string }[] = []
  if (state === 'running') {
    lines.push({ text: `Tenggat ${wib(timer.dueAt)}` })
    lines.push({ text: `Sisa ${formatDuration(timer.remainingMs)}`, className: tone === 'warning' ? 'text-power' : 'text-fg' })
  } else if (state === 'breached') {
    lines.push({ text: timer.dueAt ? `Tenggat ${wib(timer.dueAt)}` : `Terlewati sejak ${wib(timer.breachedAt)}` })
    lines.push({ text: `Lewat ${formatDuration(timer.remainingMs)}`, className: 'font-medium text-danger' })
    if (!timer.dueAt) lines.push({ text: status === 'pending' ? 'Jam dijeda karena menunggu pelanggan.' : 'Jam sedang dijeda.' })
  } else if (state === 'paused') {
    lines.push({
      text:
        status === 'pending'
          ? 'Dijeda karena menunggu pelanggan.'
          : status === 'resolved' || status === 'closed'
            ? 'Dijeda — tiket sudah selesai tanpa langkah ini.'
            : 'Dijeda.',
    })
    lines.push({ text: `Terpakai ${used}, sisa ${formatDuration(timer.remainingMs)}` })
  } else {
    lines.push({ text: `Terpenuhi ${wib(timer.metAt)}` })
    lines.push({
      text: state === 'met_late' ? `Terpakai ${used} — terlambat ${formatDuration(timer.remainingMs)}` : `Terpakai ${used}`,
      className: state === 'met_late' ? 'text-danger' : undefined,
    })
  }
  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-fg">{clockLabel[clock]}</span>
        <Pill tone={tone}>{timerStateLabel[state]}</Pill>
      </div>
      <UsageBar percent={timer.percent} tone={tone} />
      <p className="flex justify-between gap-2 text-xs text-subtle">
        <span>Target {describeTarget(timer.targetMinutes, mode, calendar)}</span>
        <span className="font-mono">{timer.percent}%</span>
      </p>
      <ul className="flex flex-col gap-0.5 text-xs text-muted">
        {lines.map((l) => (
          <li key={l.text} className={l.className}>
            {l.text}
          </li>
        ))}
      </ul>
    </li>
  )
}

/** Sidebar SLA panel: mode, both clocks with target, due date (WIB), time left/overdue and state. */
export function SlaPanel({
  sla,
  calendar,
  status,
  warnPercent,
}: {
  sla: SlaView | undefined
  calendar: BusinessCalendar
  status: TicketStatus
  warnPercent: number
}) {
  return (
    <Card className="p-5" role="region" aria-label="SLA">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] tracking-wider text-subtle uppercase">SLA</p>
        {sla ? <Pill tone={sla.mode === '24x7' ? 'warning' : 'neutral'}>{slaModeLabel[sla.mode]}</Pill> : null}
      </div>
      {sla ? (
        <ul className="mt-3 flex flex-col gap-5">
          {(['firstResponse', 'resolution'] as const).map((k) => (
            <Clock key={k} clock={k} timer={sla[k]} mode={sla.mode} calendar={calendar} status={status} warnPercent={warnPercent} />
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-subtle">Tiket ini dibuat sebelum pelacakan SLA aktif.</p>
      )}
    </Card>
  )
}

/** Customer satisfaction rating (stars + comment). */
export function CsatCard({ csat }: { csat: { rating: number; comment?: string; at: string } }) {
  return (
    <Card className="p-5">
      <p className="font-mono text-[11px] tracking-wider text-subtle uppercase">Kepuasan pelanggan</p>
      <div className="mt-2 flex items-center gap-2">
        <span role="img" aria-label={`Nilai ${csat.rating} dari 5`} className="inline-flex gap-0.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} aria-hidden className={cn('size-4', n <= csat.rating ? 'fill-power text-power' : 'text-line-strong')} />
          ))}
        </span>
        <span className="font-mono text-sm text-fg">{csat.rating}/5</span>
      </div>
      {csat.comment ? <p className="mt-2 text-sm break-words whitespace-pre-line text-muted">“{csat.comment}”</p> : null}
      <p className="mt-2 text-xs text-subtle">
        <time dateTime={csat.at}>{formatDateTime(csat.at)}</time>
      </p>
    </Card>
  )
}
