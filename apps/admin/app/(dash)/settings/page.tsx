import { can } from '@df18/auth/permissions'
import { settingsSchema } from '@df18/content/schemas'
import { getSettingsAdmin } from '@df18/db/admin'
import type { Metadata } from 'next'
import { z } from 'zod'
import type { JsonSchema } from '@/components/form/json-schema'
import { SettingsEditor } from '@/components/settings/settings-editor'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Pengaturan Situs' }

export default async function SettingsPage() {
  const staff = await requireStaff({ settings: ['read'] })
  const value = (await getSettingsAdmin()) ?? {}
  // JSON round-trip: client components only accept plain objects.
  const schema = JSON.parse(JSON.stringify(z.toJSONSchema(settingsSchema, { io: 'input', unrepresentable: 'any' }))) as JsonSchema
  return (
    <>
      <PageHeader
        title="Pengaturan Situs"
        description="Identitas perusahaan, kontak, DF18-CSIRT, navigasi header, ticker, angka kunci, dan penerima notifikasi formulir."
      />
      <SettingsEditor schema={schema} initial={JSON.parse(JSON.stringify(value))} canWrite={can(staff.role, { settings: ['write'] })} />
    </>
  )
}
