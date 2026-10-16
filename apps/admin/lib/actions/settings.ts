'use server'

import { recordAudit, saveSettings } from '@df18/db/admin'
import { runAction } from './helpers'

export async function saveSettingsAction(input: unknown) {
  return runAction({ settings: ['write'] }, async ({ actor }) => {
    await saveSettings(input, actor)
    await recordAudit(actor, 'settings.update', { type: 'settings', id: 'global', label: 'Pengaturan situs' })
    return { data: undefined, tags: ['settings'], message: 'Pengaturan tersimpan.' }
  })
}
