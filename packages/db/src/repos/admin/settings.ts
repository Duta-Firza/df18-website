import { settingsSchema } from '@df18/content/schemas'
import { connectDb } from '../../connection'
import { SettingsModel } from '../../models'
import { saveRevision } from './audit'
import type { Actor } from './util'

export async function getSettingsAdmin() {
  await connectDb()
  const doc = await SettingsModel.findOne({ key: 'global' }).lean()
  return (doc?.value ?? null) as Record<string, unknown> | null
}

export async function saveSettings(input: unknown, actor: Actor) {
  const value = settingsSchema.parse(input)
  await connectDb()
  const before = await SettingsModel.findOne({ key: 'global' }).lean()
  if (before) await saveRevision('settings', 'global', before.value, actor)
  await SettingsModel.updateOne({ key: 'global' }, { $set: { value } }, { upsert: true })
  return value
}
