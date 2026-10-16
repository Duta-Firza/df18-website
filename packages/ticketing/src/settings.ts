import { connectDb } from '@df18/db'
import { SupportSettingsModel } from '@df18/db/models'
import { supportSettingsSchema, type SupportSettings } from './schemas'
import { DEFAULT_SLA_TARGETS, type BusinessCalendar } from './sla'

/**
 * Support settings with defaults from the plan (business hours Mon–Fri 08:00–17:00 WIB, SLA targets,
 * warning at 75 %). Holidays: fixed-date national holidays only — moving holidays and "cuti bersama"
 * follow the yearly SKB and are entered in the admin.
 */
const fixedHolidays = (year: number) => [
  { date: `${year}-01-01`, name: 'Tahun Baru Masehi' },
  { date: `${year}-05-01`, name: 'Hari Buruh Internasional' },
  { date: `${year}-06-01`, name: 'Hari Lahir Pancasila' },
  { date: `${year}-08-17`, name: 'Hari Kemerdekaan RI' },
  { date: `${year}-12-25`, name: 'Hari Raya Natal' },
]

export const DEFAULT_SUPPORT_SETTINGS: SupportSettings = {
  businessHours: { days: [1, 2, 3, 4, 5], start: '08:00', end: '17:00' },
  holidays: [...fixedHolidays(2026), ...fixedHolidays(2027)],
  targets: DEFAULT_SLA_TARGETS,
  criticalAlwaysOn: true,
  warnPercent: 75,
  escalationEmails: [],
  csatEnabled: true,
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h! * 60 + m!
}

export function calendarOf(s: SupportSettings): BusinessCalendar {
  return {
    utcOffsetMinutes: 7 * 60,
    workdays: s.businessHours.days,
    startMinute: toMinutes(s.businessHours.start),
    endMinute: toMinutes(s.businessHours.end),
    holidays: s.holidays.map((h) => h.date),
  }
}

/** Stored settings, or the defaults when none are saved yet (invalid stored data falls back too). */
export async function getSupportSettings(): Promise<SupportSettings> {
  await connectDb()
  const doc = await SupportSettingsModel.findOne({ key: 'global' }).lean<{ value?: unknown }>()
  if (!doc?.value) return DEFAULT_SUPPORT_SETTINGS
  const parsed = supportSettingsSchema.safeParse(doc.value)
  if (!parsed.success) {
    console.error('[ticketing] invalid support settings, using defaults', parsed.error.issues[0])
    return DEFAULT_SUPPORT_SETTINGS
  }
  return parsed.data
}

/** Validate and store; returns the parsed settings. */
export async function saveSupportSettings(input: unknown, by: { id: string; email: string }): Promise<SupportSettings> {
  const value = supportSettingsSchema.parse(input)
  value.holidays = [...new Map(value.holidays.map((h) => [h.date, h])).values()].sort((a, b) => a.date.localeCompare(b.date))
  await connectDb()
  await SupportSettingsModel.updateOne({ key: 'global' }, { $set: { value, updatedBy: by } }, { upsert: true })
  return value
}
