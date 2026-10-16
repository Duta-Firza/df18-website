import {
  impactLabels,
  incidentTypeText,
  ongoingLabels,
  reportTypeLabels,
  tlpLabels,
  type IncidentDetails,
} from '@df18/ticketing'
import { ShieldAlert } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Card, CardHeader } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'
import { PlainText } from './plain-text'
import { TlpChip } from './tlp'

/** As reported ("2026-10-16 08:30 WITA"), plus WIB when the reporter used another zone. */
function when(local: string | undefined, utc: string | undefined, timezone: IncidentDetails['timezone']) {
  if (!local) return null
  const reported = `${local.replace('T', ' ')} ${timezone}`
  return timezone === 'WIB' || !utc ? reported : `${reported} (${formatDateTime(utc)} WIB)`
}

/** Banner for TLP:RED reports (top of the ticket page). */
export function TlpRedBanner() {
  return (
    <p role="note" className="flex items-start gap-2 rounded-xl border border-danger bg-danger/15 px-4 py-3 text-sm font-medium text-fg">
      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
      <span>
        <span className="font-mono text-danger">TLP:RED</span> — jangan bagikan di luar penerima yang disebut.
      </span>
    </p>
  )
}

/** Structured DF18-CSIRT report (RFC 2350 §6) as submitted by the reporter. */
export function IncidentPanel({ details }: { details: IncidentDetails }) {
  const rows: [string, ReactNode][] = [
    ['Jenis laporan', reportTypeLabels[details.reportType].id],
    [
      'Laporan terkait',
      details.relatedTrackingId ? (
        <Link href={`/tickets?status=all&q=${encodeURIComponent(details.relatedTrackingId)}`} className="font-mono text-primary hover:underline">
          {details.relatedTrackingId}
        </Link>
      ) : null,
    ],
    ['Tipe insiden', incidentTypeText(details)],
    ['Organisasi', details.organization],
    ['Jabatan pelapor', details.position],
    ['Waktu kejadian', when(details.occurredLocal, details.occurredAt, details.timezone)],
    ['Waktu terdeteksi', when(details.detectedLocal, details.detectedAt, details.timezone)],
    ['Masih berlangsung', ongoingLabels[details.ongoing].id],
    ['Dampak', impactLabels[details.impact].id],
    [
      'TLP',
      <span key="tlp" className="inline-flex flex-wrap items-center gap-2">
        <TlpChip tlp={details.tlp} title={tlpLabels[details.tlp].id} />
        <span className="text-muted">{tlpLabels[details.tlp].id.split(' — ')[1]}</span>
      </span>,
    ],
  ]
  const texts: [string, string | undefined][] = [
    ['Deskripsi dampak', details.impactDescription],
    ['Aset terdampak', details.affectedAssets],
    ['Tindakan yang sudah diambil', details.actionsTaken],
  ]
  return (
    <Card role="region" aria-label="Laporan insiden">
      <CardHeader
        title={
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="size-4 text-danger" aria-hidden /> Laporan insiden DF18-CSIRT
          </span>
        }
        actions={<TlpChip tlp={details.tlp} title={tlpLabels[details.tlp].id} />}
      />
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 p-5 text-sm sm:grid-cols-2">
        {rows
          .filter(([, v]) => v !== null && v !== undefined && v !== '')
          .map(([k, v]) => (
            <div key={k} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs text-subtle">{k}</dt>
              <dd className="break-words text-fg">{v}</dd>
            </div>
          ))}
        {texts
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex min-w-0 flex-col gap-1 sm:col-span-2">
              <dt className="text-xs text-subtle">{k}</dt>
              <dd className="rounded-lg border border-line bg-bg px-3 py-2">
                <PlainText text={v!} />
              </dd>
            </div>
          ))}
      </dl>
    </Card>
  )
}
