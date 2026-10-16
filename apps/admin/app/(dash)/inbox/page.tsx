import { inquiryStatuses, listInquiries, type InquiryStatus } from '@df18/db/admin'
import { cn } from '@df18/ui/lib/cn'
import type { Metadata } from 'next'
import Link from 'next/link'
import { statusLabel, statusTone } from '@/components/inbox/status'
import { Card, EmptyState, PageHeader, Pill, tableClass } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { enumLabels } from '@/components/form/labels'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Pesan Masuk' }

const PAGE_SIZE = 30

export default async function InboxPage(props: PageProps<'/inbox'>) {
  await requireStaff({ inbox: ['read'] })
  const sp = await props.searchParams
  const status = inquiryStatuses.includes(sp.status as InquiryStatus) ? (sp.status as InquiryStatus) : undefined
  const page = Math.max(1, Number(sp.page) || 1)
  const { items, total } = await listInquiries({ status, page, pageSize: PAGE_SIZE })
  const filters = [{ value: undefined, label: 'Semua (tanpa spam)' }, ...inquiryStatuses.map((s) => ({ value: s, label: statusLabel[s] }))]
  const pages = Math.ceil(total / PAGE_SIZE)
  return (
    <>
      <PageHeader title="Pesan Masuk" description="Pesan dari formulir kontak situs. Balas langsung lewat email pengirim." />
      <nav aria-label="Filter status" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.label}
            href={f.value ? `/inbox?status=${f.value}` : '/inbox'}
            className={cn('rounded-lg border px-3 py-1.5 text-sm', status === f.value ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:text-fg')}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {items.length ? (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th>Pengirim</th>
                <th>Topik</th>
                <th>Pesan</th>
                <th>Diterima</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((q) => (
                <tr key={q.id} className={cn('hover:bg-surface-2/50', q.status === 'new' && 'font-medium')}>
                  <td>
                    <Link href={`/inbox/${q.id}`} className="block hover:text-primary">
                      <span className="block text-fg">{String(q.name)}</span>
                      <span className="block text-xs font-normal text-subtle">{String(q.company ?? q.email)}</span>
                    </Link>
                  </td>
                  <td className="text-muted">{enumLabels[String(q.interest)] ?? (q.interest === 'general' ? 'Umum' : String(q.interest ?? '—'))}</td>
                  <td className="max-w-md text-muted">
                    <span className="line-clamp-2 font-normal">{String(q.message)}</span>
                  </td>
                  <td className="whitespace-nowrap text-muted">{formatDateTime(q.createdAt as string)}</td>
                  <td>
                    <Pill tone={statusTone[q.status as InquiryStatus]}>{statusLabel[q.status as InquiryStatus]}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState title="Tidak ada pesan." description="Pesan dari formulir kontak akan muncul di sini." />
      )}
      {pages > 1 ? (
        <div className="flex items-center justify-between text-sm text-muted">
          <span>
            Halaman {page} dari {pages} · {total} pesan
          </span>
          <div className="flex gap-2">
            {page > 1 ? <Link href={`/inbox?${new URLSearchParams({ ...(status ? { status } : {}), page: String(page - 1) })}`} className="text-primary">Sebelumnya</Link> : null}
            {page < pages ? <Link href={`/inbox?${new URLSearchParams({ ...(status ? { status } : {}), page: String(page + 1) })}`} className="text-primary">Berikutnya</Link> : null}
          </div>
        </div>
      ) : null}
    </>
  )
}
