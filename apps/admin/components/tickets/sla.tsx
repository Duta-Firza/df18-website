import { cn } from '@df18/ui/lib/cn'
import type { SlaTimerView, SlaView } from '@df18/ticketing'
import { formatDuration, type SlaMode, type TimerState } from '@df18/ticketing/sla'
import { AlertTriangle, Check, Clock, Pause } from 'lucide-react'
import { formatDateTime } from '@/lib/format'

/** SLA wording and the queue badge (client-safe; the views are computed on the server at read time). */

export type SlaClock = 'firstResponse' | 'resolution'

export const clockLabel: Record<SlaClock, string> = { firstResponse: 'Respons pertama', resolution: 'Penyelesaian' }
const clockShort: Record<SlaClock, string> = { firstResponse: 'Respons', resolution: 'Selesai' }

export const timerStateLabel: Record<TimerState, string> = {
  running: 'Berjalan',
  paused: 'Dijeda',
  met: 'Terpenuhi',
  met_late: 'Terpenuhi (terlambat)',
  breached: 'Terlewati',
}

export const slaModeLabel: Record<SlaMode, string> = { business: 'Jam kerja', '24x7': '24×7' }

/** "16 Okt 2026, 14.30 WIB" */
export const wib = (iso?: string) => (iso ? `${formatDateTime(iso)} WIB` : '—')

export type SlaBadgeTone = 'running' | 'warning' | 'breached' | 'paused' | 'met' | 'late'

export type SlaBadge = { tone: SlaBadgeTone; text: string; title: string }

const open = (s: TimerState) => s === 'running' || s === 'paused' || s === 'breached'

/**
 * The clock that matters most for the queue: an overdue one first, else the running clock with the
 * least time left, else "paused"; with both clocks met just a check mark.
 */
export function slaBadge(sla: SlaView | undefined, warnPercent: number): SlaBadge | null {
  if (!sla) return null
  const clocks = (['firstResponse', 'resolution'] as const).map((k) => [k, sla[k]] as [SlaClock, SlaTimerView])
  const nearest = (state: TimerState) =>
    clocks.filter(([, t]) => t.state === state).sort(([, a], [, b]) => a.remainingMs - b.remainingMs)[0]
  const breached = nearest('breached')
  if (breached) {
    const [k, t] = breached
    const late = formatDuration(Math.min(0, t.remainingMs))
    return { tone: 'breached', text: `Terlewati ${late}`, title: `${clockLabel[k]} terlewati ${late}${t.dueAt ? ` · tenggat ${wib(t.dueAt)}` : ''}` }
  }
  const running = nearest('running')
  if (running) {
    const [k, t] = running
    const left = formatDuration(t.remainingMs)
    return {
      tone: t.percent >= warnPercent ? 'warning' : 'running',
      text: `${clockShort[k]} ≤ ${left}`,
      title: `${clockLabel[k]}: sisa ${left} (${t.percent}% terpakai) · tenggat ${wib(t.dueAt)}`,
    }
  }
  if (clocks.some(([, t]) => open(t.state))) return { tone: 'paused', text: 'Dijeda', title: 'SLA dijeda (menunggu pelanggan atau tiket selesai)' }
  if (clocks.some(([, t]) => t.state === 'met_late')) return { tone: 'late', text: 'Terlambat', title: 'SLA terpenuhi, tetapi melewati target' }
  return { tone: 'met', text: 'Terpenuhi', title: 'SLA terpenuhi' }
}

const badgeTone: Record<SlaBadgeTone, string> = {
  running: 'border-line-strong text-muted',
  warning: 'border-power/40 bg-power/10 text-power',
  breached: 'border-danger/40 bg-danger/10 text-danger',
  paused: 'border-line bg-surface-2 text-subtle',
  met: 'border-transparent text-success',
  late: 'border-transparent text-danger',
}

const badgeIcon: Record<SlaBadgeTone, typeof Clock> = {
  running: Clock,
  warning: Clock,
  breached: AlertTriangle,
  paused: Pause,
  met: Check,
  late: Check,
}

export function SlaChip({ badge, className }: { badge: SlaBadge; className?: string }) {
  const Icon = badgeIcon[badge.tone]
  const iconOnly = badge.tone === 'met'
  return (
    <span title={badge.title} className={cn('inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap', badgeTone[badge.tone], className)}>
      <Icon className="size-3 shrink-0" aria-hidden />
      {iconOnly ? null : <span>{badge.text}</span>}
      <span className="sr-only">{iconOnly ? badge.title : ` (${badge.title})`}</span>
    </span>
  )
}
