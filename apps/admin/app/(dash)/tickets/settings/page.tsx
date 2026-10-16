import { SupportSettingsModel } from '@df18/db/models'
import { getSupportSettings } from '@df18/ticketing/settings'
import type { Metadata } from 'next'
import { SlaSettingsForm } from '@/components/tickets/sla-settings-form'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Pengaturan SLA' }

export default async function SupportSettingsPage() {
  await requireStaff({ ticket: ['manage'] })
  // getSupportSettings connects first; the stored doc only tells who saved it last.
  const settings = await getSupportSettings()
  const stored = await SupportSettingsModel.findOne({ key: 'global' }, { updatedAt: 1, updatedBy: 1 }).lean<{ updatedAt?: Date; updatedBy?: { email?: string } }>()
  return (
    <>
      <PageHeader
        title="Pengaturan SLA"
        description="Jam kerja, hari libur, target SLA per prioritas, peringatan & eskalasi, dan survei kepuasan pelanggan. Semua waktu dalam WIB (UTC+7)."
      />
      <p className="text-xs text-subtle">
        {stored
          ? `Terakhir disimpan ${formatDateTime(stored.updatedAt)}${stored.updatedBy?.email ? ` oleh ${stored.updatedBy.email}` : ''}.`
          : 'Belum pernah disimpan: tiket memakai nilai bawaan di bawah ini.'}
      </p>
      <SlaSettingsForm key={JSON.stringify(settings)} initial={settings} />
    </>
  )
}
