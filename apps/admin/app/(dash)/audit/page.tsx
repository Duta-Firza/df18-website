import { listAudit } from '@df18/db/admin'
import { cn } from '@df18/ui/lib/cn'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, EmptyState, PageHeader, tableClass } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Audit Log' }

const PAGE_SIZE = 50
const types = [
  ['', 'Semua'],
  ['page', 'Halaman'],
  ['post', 'Artikel'],
  ['pillars', 'Pilar'],
  ['services', 'Layanan'],
  ['media', 'Media'],
  ['settings', 'Pengaturan'],
  ['partners', 'Partner'],
  ['certifications', 'Sertifikasi'],
  ['posture', 'Uji keamanan'],
  ['feeds', 'Feed'],
  ['inquiry', 'Pesan'],
  ['ticket', 'Tiket'],
  ['ticket_category', 'Kategori tiket'],
  ['canned', 'Template balasan'],
  ['ticket_view', 'Tampilan tiket'],
  ['support_settings', 'Pengaturan SLA'],
  ['analytics', 'Analitik'],
  ['analytics_settings', 'Pengaturan analitik'],
  ['user', 'Pengguna'],
] as const

export default async function AuditPage(props: PageProps<'/audit'>) {
  await requireStaff({ audit: ['read'] })
  const sp = await props.searchParams
  const type = typeof sp.type === 'string' ? sp.type : ''
  const actor = typeof sp.actor === 'string' ? sp.actor : ''
  const page = Math.max(1, Number(sp.page) || 1)
  const { items, total } = await listAudit({ page, pageSize: PAGE_SIZE, entityType: type || undefined, actorId: actor || undefined })
  const pages = Math.ceil(total / PAGE_SIZE)
  const qs = (extra: Record<string, string>) => new URLSearchParams({ ...(type ? { type } : {}), ...(actor ? { actor } : {}), ...extra }).toString()
  return (
    <>
      <PageHeader title="Audit Log" description="Semua perubahan yang dilakukan staf di admin. Disimpan 2 tahun." />
      <nav aria-label="Filter jenis" className="flex flex-wrap gap-2">
        {types.map(([value, label]) => (
          <Link
            key={value}
            href={`/audit?${new URLSearchParams({ ...(value ? { type: value } : {}), ...(actor ? { actor } : {}) })}`}
            className={cn('rounded-lg border px-3 py-1.5 text-sm', type === value ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:text-fg')}
          >
            {label}
          </Link>
        ))}
        {actor ? (
          <Link href={`/audit?${new URLSearchParams(type ? { type } : {})}`} className="rounded-lg border border-power/40 px-3 py-1.5 text-sm text-power">
            Hapus filter pengguna ✕
          </Link>
        ) : null}
      </nav>
      {items.length ? (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Pengguna</th>
                <th>Aksi</th>
                <th>Objek</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => {
                const a = row.actor as { id: string; email: string; role: string }
                const e = row.entity as { type: string; id?: string; label?: string }
                return (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap text-muted">{formatDateTime(row.at as string)}</td>
                    <td>
                      <Link href={`/audit?${new URLSearchParams({ ...(type ? { type } : {}), actor: a.id })}`} className="hover:text-primary">
                        {a.email}
                      </Link>
                      <span className="block text-xs text-subtle">{a.role}</span>
                    </td>
                    <td>
                      <code className="font-mono text-xs text-fg">{String(row.action)}</code>
                    </td>
                    <td className="max-w-xs text-muted">
                      <span className="line-clamp-1">{e.label ?? e.id ?? e.type}</span>
                      {row.changes ? (
                        <details className="mt-1 text-xs">
                          <summary className="cursor-pointer text-subtle">Detail</summary>
                          <pre className="mt-1 max-h-48 overflow-auto rounded-lg bg-surface-2 p-2 font-mono text-[11px] whitespace-pre-wrap">{JSON.stringify(row.changes, null, 2)}</pre>
                        </details>
                      ) : null}
                    </td>
                    <td className="font-mono text-xs text-subtle">{String(row.ip ?? '—')}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState title="Belum ada aktivitas tercatat." />
      )}
      {pages > 1 ? (
        <div className="flex items-center justify-between text-sm text-muted">
          <span>
            Halaman {page} dari {pages} · {total} entri
          </span>
          <div className="flex gap-3">
            {page > 1 ? <Link href={`/audit?${qs({ page: String(page - 1) })}`} className="text-primary">Sebelumnya</Link> : null}
            {page < pages ? <Link href={`/audit?${qs({ page: String(page + 1) })}`} className="text-primary">Berikutnya</Link> : null}
          </div>
        </div>
      ) : null}
    </>
  )
}
