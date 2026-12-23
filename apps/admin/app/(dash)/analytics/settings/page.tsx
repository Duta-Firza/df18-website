import { getAnalyticsSettings } from '@df18/analytics/settings'
import { AnalyticsSettingsModel } from '@df18/db/models'
import { getClientIp } from '@df18/security/client-ip'
import { CircleCheck, CircleX } from 'lucide-react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { AnalyticsSettingsForm } from '@/components/analytics/settings-form'
import { Card, CardHeader, PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Pengaturan Analitik' }

const collected = [
  'Halaman yang dibuka, tanpa parameter URL atau fragmen; ID tiket, token, dan email di path disamarkan.',
  'Domain situs perujuk (tanpa path) dan tag kampanye UTM.',
  'Negara (dari IP, saat itu juga), jenis perangkat, keluarga browser dan sistem operasi.',
  'Waktu aktif di halaman (hanya saat tab terlihat), klik ke situs lain (host dan path), dan event khusus (nama + maks. 5 properti singkat).',
  'Pengenal pengunjung harian: hash dari IP + user agent dengan kunci acak harian yang dihapus setelah 48 jam.',
]
const neverCollected = [
  'Alamat IP dan user agent lengkap (hanya dipakai sesaat di memori).',
  'Cookie, local storage, atau penyimpanan lain di perangkat pengunjung.',
  'Isi formulir, query string, nama, email, atau data pribadi lainnya.',
  'Kunjungan dengan sinyal Global Privacy Control (bila diaktifkan), bot, pratinjau draf, dan IP yang dikecualikan.',
]

export default async function AnalyticsSettingsPage() {
  await requireStaff({ settings: ['write'] })
  // getAnalyticsSettings connects first; the stored doc only tells who saved it last.
  const settings = await getAnalyticsSettings()
  const stored = await AnalyticsSettingsModel.findOne({ key: 'global' }, { updatedAt: 1, updatedBy: 1 }).lean<{ updatedAt?: Date; updatedBy?: { email?: string } }>()
  const myIp = getClientIp(await headers())
  return (
    <>
      <PageHeader
        title="Pengaturan Analitik"
        description={
          <>
            Pencatatan kunjungan untuk{' '}
            <Link href="/analytics" className="text-primary hover:underline">
              Statistik Pengunjung
            </Link>
            : aktif/nonaktif, privasi, IP yang tidak dihitung, dan masa simpan data mentah.
          </>
        }
      />
      <p className="text-xs text-subtle">
        {stored
          ? `Terakhir disimpan ${formatDateTime(stored.updatedAt)}${stored.updatedBy?.email ? ` oleh ${stored.updatedBy.email}` : ''}.`
          : 'Belum pernah disimpan: analitik memakai nilai bawaan di bawah ini.'}
      </p>
      <AnalyticsSettingsForm key={JSON.stringify(settings)} initial={settings} myIp={myIp} />
      <Card>
        <CardHeader title="Apa yang dicatat" description="Analitik first-party: berjalan di server DF18, tanpa layanan pihak ketiga. Sesuai bagian “Analitik pengunjung” di Kebijakan Privasi." />
        <div className="grid gap-6 p-5 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-fg">Dicatat</p>
            <ul className="flex flex-col gap-2 text-sm text-muted">
              {collected.map((t) => (
                <li key={t} className="flex gap-2">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-fg">Tidak pernah dicatat</p>
            <ul className="flex flex-col gap-2 text-sm text-muted">
              {neverCollected.map((t) => (
                <li key={t} className="flex gap-2">
                  <CircleX className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </>
  )
}
