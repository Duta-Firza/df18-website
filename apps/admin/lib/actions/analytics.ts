'use server'

import { analyticsSettingsSchema, getAnalyticsSettings, saveAnalyticsSettings, type AnalyticsSettings } from '@df18/analytics/settings'
import { recordAudit } from '@df18/db/admin'
import { ActionError, fieldErrors, runAction } from './helpers'

const messages: [RegExp, string][] = [
  [/^excludedIps\.\d+$/, 'Bukan alamat IP atau CIDR yang valid (contoh: 203.0.113.7, 203.0.113.0/24, 2001:db8::/32).'],
  [/^excludedIps$/, 'Maksimal 100 alamat.'],
  [/^retentionDays$/, 'Isi bilangan bulat 30–90 hari.'],
  [/^(enabled|honorGpc)$/, 'Nilai tidak valid.'],
]

/** Admin → Pengaturan Analitik. Shorter retention is enforced by the rollup job (pruneRawEvents). */
export async function saveAnalyticsSettingsAction(input: unknown) {
  return runAction({ settings: ['write'] }, async ({ staff, actor }) => {
    const parsed = analyticsSettingsSchema.safeParse(input)
    if (!parsed.success) {
      const errors: Record<string, string> = {}
      for (const [path, message] of Object.entries(fieldErrors(parsed.error))) errors[path] = messages.find(([re]) => re.test(path))?.[1] ?? message
      throw new ActionError('Periksa kembali isian yang ditandai.', errors)
    }
    const before = await getAnalyticsSettings()
    const saved = await saveAnalyticsSettings(parsed.data, { id: staff.id, email: staff.email })
    const changed = (Object.keys(saved) as (keyof AnalyticsSettings)[]).filter((k) => JSON.stringify(saved[k]) !== JSON.stringify(before[k]))
    await recordAudit(actor, 'analytics_settings.save', { type: 'analytics_settings', id: 'global', label: 'Pengaturan Analitik' }, {
      changed,
      enabled: saved.enabled,
      honorGpc: saved.honorGpc,
      retentionDays: saved.retentionDays,
      excludedIps: {
        count: saved.excludedIps.length,
        added: saved.excludedIps.filter((ip) => !before.excludedIps.includes(ip)),
        removed: before.excludedIps.filter((ip) => !saved.excludedIps.includes(ip)),
      },
    })
    return { data: undefined, message: 'Pengaturan analitik disimpan.' }
  })
}
