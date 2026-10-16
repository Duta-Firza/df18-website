import type { TicketPriority, TicketStatus } from './model'

/**
 * SLA clocks. Pure functions: the service stores timers on the ticket and the worker turns due
 * warnings/breaches into notifications.
 *
 * - Business mode counts only working hours on working days, skipping holidays (WIB, UTC+7 — no
 *   daylight saving in Indonesia, so a fixed offset is exact). 24x7 mode counts wall-clock time.
 * - A ticket has two timers: first response (until the first public staff reply) and resolution
 *   (until resolved). Both pause while the ticket waits for the customer (and while resolved/closed),
 *   and resume where they left off.
 */

export type SlaMode = 'business' | '24x7'

export type BusinessCalendar = {
  /** Minutes east of UTC (WIB = 420). */
  utcOffsetMinutes: number
  /** ISO weekdays: 1 = Monday … 7 = Sunday. */
  workdays: number[]
  /** Working hours as minutes after local midnight (08:00 = 480, 17:00 = 1020). */
  startMinute: number
  endMinute: number
  /** Local dates (YYYY-MM-DD) with no working hours. */
  holidays: string[]
}

export type SlaTimer = {
  targetMinutes: number
  /** Counted time (ms) from finished running segments. */
  elapsedMs: number
  /** Set while the clock runs. */
  runningSince: Date | null
  /** When the target is reached if the clock keeps running (null while paused). */
  dueAt: Date | null
  /** When the warning threshold is reached (null while paused or once warned). */
  warnAt: Date | null
  metAt: Date | null
  warnedAt: Date | null
  breachedAt: Date | null
}

export type SlaTargets = Record<TicketPriority, { firstResponse: number; resolution: number }>

/** Defaults from the Phase 5 plan: business day = 08:00–17:00 (9 h). Critical runs 24/7. */
export const DEFAULT_SLA_TARGETS: SlaTargets = {
  critical: { firstResponse: 60, resolution: 8 * 60 },
  high: { firstResponse: 4 * 60, resolution: 2 * 9 * 60 },
  medium: { firstResponse: 9 * 60, resolution: 5 * 9 * 60 },
  low: { firstResponse: 2 * 9 * 60, resolution: 10 * 9 * 60 },
}

export const DEFAULT_CALENDAR: BusinessCalendar = {
  utcOffsetMinutes: 7 * 60,
  workdays: [1, 2, 3, 4, 5],
  startMinute: 8 * 60,
  endMinute: 17 * 60,
  holidays: [],
}

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
/** Safety stop for calendars without working time (10 years of days). */
const MAX_DAYS = 3660

const localDate = (localMs: number) => new Date(localMs).toISOString().slice(0, 10)
/** ISO weekday of a local day start (1 = Monday). */
const weekday = (localMs: number) => ((new Date(localMs).getUTCDay() + 6) % 7) + 1

function isWorkday(cal: BusinessCalendar, dayStartLocal: number) {
  return cal.workdays.includes(weekday(dayStartLocal)) && !cal.holidays.includes(localDate(dayStartLocal))
}

function assertUsable(cal: BusinessCalendar) {
  if (!cal.workdays.length || cal.endMinute <= cal.startMinute)
    throw new Error('Business calendar has no working time')
}

/** Counted milliseconds between two instants. */
export function countedMs(from: Date, to: Date, mode: SlaMode, cal: BusinessCalendar = DEFAULT_CALENDAR): number {
  const a = from.getTime()
  const b = to.getTime()
  if (b <= a) return 0
  if (mode === '24x7') return b - a
  assertUsable(cal)
  const offset = cal.utcOffsetMinutes * MINUTE
  const localA = a + offset
  const localB = b + offset
  let total = 0
  for (let day = Math.floor(localA / DAY) * DAY, n = 0; day < localB && n < MAX_DAYS; day += DAY, n++) {
    if (!isWorkday(cal, day)) continue
    const start = Math.max(localA, day + cal.startMinute * MINUTE)
    const end = Math.min(localB, day + cal.endMinute * MINUTE)
    if (end > start) total += end - start
  }
  return total
}

/** The instant reached after counting `ms` from `from`. */
export function addCountedMs(from: Date, ms: number, mode: SlaMode, cal: BusinessCalendar = DEFAULT_CALENDAR): Date {
  if (ms <= 0) return new Date(from)
  if (mode === '24x7') return new Date(from.getTime() + ms)
  assertUsable(cal)
  const offset = cal.utcOffsetMinutes * MINUTE
  let local = from.getTime() + offset
  let left = ms
  for (let n = 0; n < MAX_DAYS; n++) {
    const day = Math.floor(local / DAY) * DAY
    if (isWorkday(cal, day)) {
      const start = Math.max(local, day + cal.startMinute * MINUTE)
      const end = day + cal.endMinute * MINUTE
      if (end > start) {
        if (left <= end - start) return new Date(start + left - offset)
        left -= end - start
      }
    }
    local = day + DAY
  }
  throw new Error('SLA due date is out of range')
}

// ---------------------------------------------------------------------------------------------
// Timers

export type TimerContext = { mode: SlaMode; calendar: BusinessCalendar; warnPercent: number }

const warnMs = (t: SlaTimer, ctx: TimerContext) => t.targetMinutes * MINUTE * (ctx.warnPercent / 100)

/** Schedule dueAt/warnAt for a timer that runs from `since` with `t.elapsedMs` already counted. */
function schedule(t: SlaTimer, since: Date, ctx: TimerContext): SlaTimer {
  const remaining = t.targetMinutes * MINUTE - t.elapsedMs
  const toWarn = warnMs(t, ctx) - t.elapsedMs
  return {
    ...t,
    runningSince: since,
    dueAt: addCountedMs(since, Math.max(0, remaining), ctx.mode, ctx.calendar),
    warnAt: t.warnedAt || t.breachedAt ? null : addCountedMs(since, Math.max(0, toWarn), ctx.mode, ctx.calendar),
  }
}

export function startTimer(targetMinutes: number, now: Date, ctx: TimerContext): SlaTimer {
  return schedule(
    { targetMinutes, elapsedMs: 0, runningSince: null, dueAt: null, warnAt: null, metAt: null, warnedAt: null, breachedAt: null },
    now,
    ctx,
  )
}

export function pauseTimer(t: SlaTimer, now: Date, ctx: Pick<TimerContext, 'mode' | 'calendar'>): SlaTimer {
  if (!t.runningSince) return t
  return {
    ...t,
    elapsedMs: t.elapsedMs + countedMs(t.runningSince, now, ctx.mode, ctx.calendar),
    runningSince: null,
    dueAt: null,
    warnAt: null,
  }
}

export function resumeTimer(t: SlaTimer, now: Date, ctx: TimerContext): SlaTimer {
  if (t.runningSince || t.metAt) return t
  return schedule(t, now, ctx)
}

/** Stop for good (first reply sent / ticket resolved); late completion counts as a breach. */
export function meetTimer(t: SlaTimer, now: Date, ctx: Pick<TimerContext, 'mode' | 'calendar'>): SlaTimer {
  if (t.metAt) return t
  const dueAt = t.dueAt
  const paused = pauseTimer(t, now, ctx)
  const late = paused.elapsedMs > paused.targetMinutes * MINUTE
  return {
    ...paused,
    metAt: now,
    breachedAt: paused.breachedAt ?? (late ? (dueAt && dueAt < now ? dueAt : now) : null),
  }
}

/** Undo "met" (a resolved ticket is reopened): the clock continues from where it stopped. */
export function reopenTimer(t: SlaTimer, now: Date, ctx: TimerContext): SlaTimer {
  if (!t.metAt) return resumeTimer(t, now, ctx)
  return schedule({ ...t, metAt: null }, now, ctx)
}

/**
 * New target and/or mode (priority or category changed). Time already counted stays counted under
 * the old mode; the rest of the clock runs under the new one.
 */
export function retargetTimer(
  t: SlaTimer,
  targetMinutes: number,
  now: Date,
  from: Pick<TimerContext, 'mode' | 'calendar'>,
  to: TimerContext,
): SlaTimer {
  if (t.metAt) return { ...t, targetMinutes }
  const wasRunning = Boolean(t.runningSince)
  const paused = pauseTimer(t, now, from)
  const next: SlaTimer = { ...paused, targetMinutes }
  return wasRunning ? schedule(next, now, to) : next
}

export type TimerState = 'running' | 'paused' | 'met' | 'breached' | 'met_late'

export type TimerStatus = {
  state: TimerState
  /** Counted time so far (ms). */
  elapsedMs: number
  /** Counted time left (ms, negative once overdue). */
  remainingMs: number
  /** 0–100+ of the target used. */
  percent: number
  dueAt: Date | null
}

export function timerStatus(t: SlaTimer, now: Date, ctx: Pick<TimerContext, 'mode' | 'calendar'>): TimerStatus {
  const elapsedMs = t.elapsedMs + (t.runningSince ? countedMs(t.runningSince, now, ctx.mode, ctx.calendar) : 0)
  const target = t.targetMinutes * MINUTE
  const overdue = elapsedMs > target
  const state: TimerState = t.metAt
    ? t.breachedAt || overdue
      ? 'met_late'
      : 'met'
    : overdue || t.breachedAt
      ? 'breached'
      : t.runningSince
        ? 'running'
        : 'paused'
  return {
    state,
    elapsedMs,
    remainingMs: target - elapsedMs,
    percent: target ? Math.round((elapsedMs / target) * 100) : 0,
    dueAt: t.dueAt,
  }
}

// ---------------------------------------------------------------------------------------------
// Ticket-level rules

export type TicketSla = { mode: SlaMode; firstResponse: SlaTimer; resolution: SlaTimer }

/** Critical tickets run around the clock; otherwise the category's calendar decides. */
export function slaMode(priority: TicketPriority, categoryCalendar: SlaMode, criticalAlwaysOn = true): SlaMode {
  return priority === 'critical' && criticalAlwaysOn ? '24x7' : categoryCalendar
}

/** Statuses in which the clocks run. */
export const slaRunningStatuses = ['new', 'open'] as const satisfies readonly TicketStatus[]
export const isSlaRunning = (status: TicketStatus) => (slaRunningStatuses as readonly string[]).includes(status)

export function startTicketSla(
  priority: TicketPriority,
  mode: SlaMode,
  targets: SlaTargets,
  now: Date,
  ctx: Omit<TimerContext, 'mode'>,
): TicketSla {
  const c = { ...ctx, mode }
  return {
    mode,
    firstResponse: startTimer(targets[priority].firstResponse, now, c),
    resolution: startTimer(targets[priority].resolution, now, c),
  }
}

/**
 * Apply a status change: running statuses resume the clocks, pending pauses them, resolved meets the
 * resolution timer, closed stops everything; leaving resolved/closed reopens the resolution timer.
 */
export function slaAfterStatus(sla: TicketSla, from: TicketStatus, to: TicketStatus, now: Date, ctx: Omit<TimerContext, 'mode'>): TicketSla {
  const c = { ...ctx, mode: sla.mode }
  if (from === to) return sla
  let { firstResponse, resolution } = sla
  if (isSlaRunning(to)) {
    firstResponse = resumeTimer(firstResponse, now, c)
    resolution = from === 'resolved' || from === 'closed' ? reopenTimer(resolution, now, c) : resumeTimer(resolution, now, c)
  } else if (to === 'pending') {
    firstResponse = pauseTimer(firstResponse, now, c)
    resolution = pauseTimer(resolution, now, c)
  } else {
    // resolved / closed
    firstResponse = pauseTimer(firstResponse, now, c)
    resolution = meetTimer(resolution, now, c)
  }
  return { ...sla, firstResponse, resolution }
}

/** The first public staff reply meets the first-response timer. */
export function slaAfterFirstResponse(sla: TicketSla, now: Date, ctx: Omit<TimerContext, 'mode'>): TicketSla {
  return { ...sla, firstResponse: meetTimer(sla.firstResponse, now, { ...ctx, mode: sla.mode }) }
}

/** Priority or category changed: new targets and possibly a new mode. */
export function slaRetarget(
  sla: TicketSla,
  priority: TicketPriority,
  mode: SlaMode,
  targets: SlaTargets,
  now: Date,
  ctx: Omit<TimerContext, 'mode'>,
): TicketSla {
  const from = { mode: sla.mode, calendar: ctx.calendar }
  const to = { ...ctx, mode }
  return {
    mode,
    firstResponse: retargetTimer(sla.firstResponse, targets[priority].firstResponse, now, from, to),
    resolution: retargetTimer(sla.resolution, targets[priority].resolution, now, from, to),
  }
}

/** "1 j 30 m" / "2 h 4 j" style durations for UI and emails (minutes precision). */
export function formatDuration(ms: number, locale: 'id' | 'en' = 'id'): string {
  const total = Math.round(Math.abs(ms) / MINUTE)
  const d = Math.floor(total / (24 * 60))
  const h = Math.floor((total % (24 * 60)) / 60)
  const m = total % 60
  const u = locale === 'en' ? { d: 'd', h: 'h', m: 'm' } : { d: 'h', h: 'j', m: 'm' }
  const parts = [d ? `${d}${u.d}` : '', h ? `${h}${u.h}` : '', !d && m ? `${m}${u.m}` : ''].filter(Boolean)
  return parts.length ? parts.join(' ') : `0${u.m}`
}

/** Business minutes → "1 hari kerja" style for settings (9-hour days by default). */
export function describeTarget(minutes: number, mode: SlaMode, cal: BusinessCalendar = DEFAULT_CALENDAR): string {
  const dayMinutes = cal.endMinute - cal.startMinute
  if (mode === 'business' && minutes >= dayMinutes && minutes % dayMinutes === 0)
    return `${minutes / dayMinutes} hari kerja`
  if (minutes % 60 === 0) return `${minutes / 60} jam${mode === 'business' ? ' kerja' : ''}`
  return `${minutes} menit${mode === 'business' ? ' kerja' : ''}`
}
