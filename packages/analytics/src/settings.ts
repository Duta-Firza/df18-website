import { connectDb } from '@df18/db'
import { ANALYTICS_RAW_RETENTION_DAYS, AnalyticsEventModel, AnalyticsSettingsModel } from '@df18/db/models'
import { z } from 'zod'
import { isValidIpOrCidr, parseIpList, type IpRange } from './ip'

/** Analytics settings (Admin → Pengaturan Analitik). Server-only: uses zod and the database. */
export const analyticsSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  /** Skip visitors whose browser sends Global Privacy Control. */
  honorGpc: z.boolean().default(true),
  /** Staff/office IPs or CIDR ranges that are never counted. */
  excludedIps: z
    .array(z.string().trim().refine(isValidIpOrCidr, 'Bukan alamat IP atau CIDR yang valid'))
    .max(100)
    .default([]),
  /**
   * Days raw events are kept (daily rollups are kept regardless). The collection's TTL is the upper
   * bound (90 days, as the privacy policy states); shorter periods are pruned by the rollup job.
   */
  retentionDays: z.number().int().min(30).max(ANALYTICS_RAW_RETENTION_DAYS).default(ANALYTICS_RAW_RETENTION_DAYS),
})
export type AnalyticsSettings = z.output<typeof analyticsSettingsSchema>

export const DEFAULT_ANALYTICS_SETTINGS: AnalyticsSettings = {
  enabled: true,
  honorGpc: true,
  excludedIps: [],
  retentionDays: ANALYTICS_RAW_RETENTION_DAYS,
}

export async function getAnalyticsSettings(): Promise<AnalyticsSettings> {
  await connectDb()
  const doc = await AnalyticsSettingsModel.findOne({ key: 'global' }).lean<{ value?: unknown }>()
  const parsed = analyticsSettingsSchema.safeParse(doc?.value ?? {})
  return parsed.success ? parsed.data : DEFAULT_ANALYTICS_SETTINGS
}

type Cached = { at: number; settings: AnalyticsSettings; ranges: IpRange[] }
const globalForSettings = globalThis as typeof globalThis & { __df18AnalyticsSettings?: Cached }

/** Settings for the ingest hot path, cached for a minute per process. */
export async function ingestSettings(now = Date.now()): Promise<Cached> {
  const cached = globalForSettings.__df18AnalyticsSettings
  if (cached && now - cached.at < 60_000) return cached
  const settings = await getAnalyticsSettings().catch(() => cached?.settings ?? DEFAULT_ANALYTICS_SETTINGS)
  const next = { at: now, settings, ranges: parseIpList(settings.excludedIps).ranges }
  globalForSettings.__df18AnalyticsSettings = next
  return next
}

/**
 * Delete raw events older than the retention setting (worker, with the rollups). Needs only readWrite —
 * changing the collection TTL (collMod) is not allowed for the app's database user on Atlas.
 */
export async function pruneRawEvents(now = new Date()): Promise<number> {
  const { retentionDays } = await getAnalyticsSettings()
  if (retentionDays >= ANALYTICS_RAW_RETENTION_DAYS) return 0
  const res = await AnalyticsEventModel.deleteMany({ ts: { $lt: new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000) } })
  return res.deletedCount
}

export async function saveAnalyticsSettings(input: unknown, by: { id: string; email: string }): Promise<AnalyticsSettings> {
  const value = analyticsSettingsSchema.parse(input)
  value.excludedIps = [...new Set(value.excludedIps.map((s) => s.trim()).filter(Boolean))]
  await connectDb()
  await AnalyticsSettingsModel.updateOne({ key: 'global' }, { $set: { value, updatedBy: by } }, { upsert: true })
  delete globalForSettings.__df18AnalyticsSettings
  return value
}
