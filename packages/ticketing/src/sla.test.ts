import { describe, expect, it } from 'vitest'
import {
  addCountedMs,
  countedMs,
  DEFAULT_CALENDAR,
  DEFAULT_SLA_TARGETS,
  formatDuration,
  meetTimer,
  pauseTimer,
  resumeTimer,
  retargetTimer,
  slaAfterFirstResponse,
  slaAfterStatus,
  slaMode,
  slaRetarget,
  startTicketSla,
  startTimer,
  timerStatus,
  type BusinessCalendar,
} from './sla'

/** WIB wall-clock time → Date (UTC+7). */
const wib = (s: string) => new Date(`${s}:00+07:00`)
const H = 3_600_000
const M = 60_000
const cal: BusinessCalendar = { ...DEFAULT_CALENDAR, holidays: ['2026-12-25'] }
const ctx = { calendar: cal, warnPercent: 75 }
const biz = { ...ctx, mode: 'business' as const }
const allDay = { ...ctx, mode: '24x7' as const }

describe('business calendar', () => {
  it('counts only working hours', () => {
    // Fri 16:00 → Mon 10:00 = 1 h Friday + 2 h Monday
    expect(countedMs(wib('2026-10-16T16:00'), wib('2026-10-19T10:00'), 'business', cal)).toBe(3 * H)
    // Before opening and after closing count nothing
    expect(countedMs(wib('2026-10-19T06:00'), wib('2026-10-19T08:00'), 'business', cal)).toBe(0)
    expect(countedMs(wib('2026-10-19T17:00'), wib('2026-10-19T23:00'), 'business', cal)).toBe(0)
    // A full week = 5 × 9 h
    expect(countedMs(wib('2026-10-19T00:00'), wib('2026-10-26T00:00'), 'business', cal)).toBe(45 * H)
  })

  it('skips holidays', () => {
    // Thu 24 Dec 16:00 → Mon 28 Dec 09:00: 1 h Thu, Fri 25th holiday, 1 h Mon
    expect(countedMs(wib('2026-12-24T16:00'), wib('2026-12-28T09:00'), 'business', cal)).toBe(2 * H)
  })

  it('adds working time across nights, weekends and holidays', () => {
    expect(addCountedMs(wib('2026-10-19T10:00'), 4 * H, 'business', cal)).toEqual(wib('2026-10-19T14:00'))
    // Fri 15:00 + 4 h → Mon 10:00
    expect(addCountedMs(wib('2026-10-16T15:00'), 4 * H, 'business', cal)).toEqual(wib('2026-10-19T10:00'))
    // Saturday request starts counting Monday 08:00
    expect(addCountedMs(wib('2026-10-17T11:00'), 1 * H, 'business', cal)).toEqual(wib('2026-10-19T09:00'))
    // Exactly to closing time stays on the same day
    expect(addCountedMs(wib('2026-10-19T08:00'), 9 * H, 'business', cal)).toEqual(wib('2026-10-19T17:00'))
    // Christmas Eve 16:00 + 2 h → Mon 28 Dec 09:00
    expect(addCountedMs(wib('2026-12-24T16:00'), 2 * H, 'business', cal)).toEqual(wib('2026-12-28T09:00'))
    // 24x7 is wall clock
    expect(addCountedMs(wib('2026-10-17T23:30'), 1 * H, '24x7', cal)).toEqual(wib('2026-10-18T00:30'))
  })

  it('rejects calendars without working time', () => {
    expect(() => addCountedMs(new Date(), H, 'business', { ...cal, workdays: [] })).toThrow()
  })
})

describe('timers', () => {
  it('schedules due and warning times', () => {
    const t = startTimer(4 * 60, wib('2026-10-19T09:00'), biz)
    expect(t.dueAt).toEqual(wib('2026-10-19T13:00'))
    expect(t.warnAt).toEqual(wib('2026-10-19T12:00'))
  })

  it('pauses and resumes without losing counted time', () => {
    let t = startTimer(4 * 60, wib('2026-10-19T09:00'), biz)
    t = pauseTimer(t, wib('2026-10-19T10:00'), biz) // 1 h counted
    expect(t.elapsedMs).toBe(H)
    expect(t.dueAt).toBeNull()
    t = resumeTimer(t, wib('2026-10-21T15:00'), biz) // 3 h left → Thu 09:00
    expect(t.dueAt).toEqual(wib('2026-10-22T09:00'))
    expect(timerStatus(t, wib('2026-10-21T16:00'), biz)).toMatchObject({ state: 'running', remainingMs: 2 * H, percent: 50 })
  })

  it('meeting late records the breach at the due time', () => {
    let t = startTimer(60, wib('2026-10-19T09:00'), biz)
    t = meetTimer(t, wib('2026-10-19T11:00'), biz)
    expect(t.breachedAt).toEqual(wib('2026-10-19T10:00'))
    expect(timerStatus(t, wib('2026-10-19T12:00'), biz).state).toBe('met_late')
    const ok = meetTimer(startTimer(60, wib('2026-10-19T09:00'), biz), wib('2026-10-19T09:30'), biz)
    expect(ok.breachedAt).toBeNull()
    expect(timerStatus(ok, wib('2026-10-19T12:00'), biz).state).toBe('met')
  })

  it('retargets keeping counted time, also across modes', () => {
    let t = startTimer(9 * 60, wib('2026-10-19T09:00'), biz)
    // After 2 business hours it becomes critical (1 h, 24x7): already overdue → due immediately
    t = retargetTimer(t, 60, wib('2026-10-19T11:00'), biz, allDay)
    expect(t.elapsedMs).toBe(2 * H)
    expect(t.dueAt).toEqual(wib('2026-10-19T11:00'))
    expect(timerStatus(t, wib('2026-10-19T11:01'), allDay).state).toBe('breached')
    // Lowering urgency gives more time
    const relaxed = retargetTimer(startTimer(60, wib('2026-10-19T09:00'), biz), 120, wib('2026-10-19T09:30'), biz, biz)
    expect(relaxed.dueAt).toEqual(wib('2026-10-19T11:00'))
  })
})

describe('ticket SLA', () => {
  const targets = DEFAULT_SLA_TARGETS

  it('critical runs 24/7, others follow the category calendar', () => {
    expect(slaMode('critical', 'business')).toBe('24x7')
    expect(slaMode('high', 'business')).toBe('business')
    expect(slaMode('low', '24x7')).toBe('24x7')
    expect(slaMode('critical', 'business', false)).toBe('business')
  })

  it('follows the ticket lifecycle', () => {
    const t0 = wib('2026-10-19T09:00')
    let sla = startTicketSla('high', 'business', targets, t0, ctx)
    expect(sla.firstResponse.dueAt).toEqual(wib('2026-10-19T13:00'))
    // 2 business days (18 h): Mon 8 h + Tue 9 h + Wed 1 h
    expect(sla.resolution.dueAt).toEqual(wib('2026-10-21T09:00'))
    // Agent answers at 10:00 and waits for the customer
    sla = slaAfterFirstResponse(sla, wib('2026-10-19T10:00'), ctx)
    sla = slaAfterStatus(sla, 'new', 'pending', wib('2026-10-19T10:00'), ctx)
    expect(sla.firstResponse.metAt).toEqual(wib('2026-10-19T10:00'))
    expect(sla.resolution.runningSince).toBeNull()
    // Customer replies the next day at 14:00: resolution resumes with 17 h left
    sla = slaAfterStatus(sla, 'pending', 'open', wib('2026-10-20T14:00'), ctx)
    expect(sla.resolution.elapsedMs).toBe(H)
    expect(sla.resolution.dueAt).toEqual(wib('2026-10-22T13:00'))
    // Resolved in time
    sla = slaAfterStatus(sla, 'open', 'resolved', wib('2026-10-21T09:00'), ctx)
    expect(sla.resolution.metAt).toEqual(wib('2026-10-21T09:00'))
    expect(sla.resolution.breachedAt).toBeNull()
    // Reopened: the clock continues from 5 h counted
    sla = slaAfterStatus(sla, 'resolved', 'open', wib('2026-10-22T08:00'), ctx)
    expect(sla.resolution.metAt).toBeNull()
    expect(sla.resolution.elapsedMs).toBe(5 * H)
    expect(sla.resolution.dueAt).toEqual(wib('2026-10-23T12:00'))
  })

  it('escalating priority switches mode and target', () => {
    let sla = startTicketSla('medium', 'business', targets, wib('2026-10-17T10:00'), ctx) // Saturday
    expect(sla.firstResponse.dueAt).toEqual(wib('2026-10-19T17:00'))
    sla = slaRetarget(sla, 'critical', '24x7', targets, wib('2026-10-17T10:30'), ctx)
    expect(sla.mode).toBe('24x7')
    expect(sla.firstResponse.dueAt).toEqual(wib('2026-10-17T11:30'))
  })

  it('formats durations', () => {
    expect(formatDuration(90 * M)).toBe('1j 30m')
    expect(formatDuration(26 * H, 'en')).toBe('1d 2h')
    expect(formatDuration(-5 * M)).toBe('5m')
    expect(formatDuration(0)).toBe('0m')
  })
})
