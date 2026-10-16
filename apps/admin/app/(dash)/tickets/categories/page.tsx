import { buttonVariants } from '@df18/ui/components/button'
import { priorityLabel } from '@df18/ticketing'
import { listCategories, listStaffMembers } from '@df18/ticketing/queries'
import { ChevronRight, Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { priorityTone } from '@/components/tickets/labels'
import { Card, EmptyState, PageHeader, Pill, tableClass } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Kategori Tiket' }

export default async function TicketCategoriesPage() {
  await requireStaff({ ticket: ['manage'] })
  const [categories, members] = await Promise.all([listCategories(), listStaffMembers()])
  const names = new Map(members.map((m) => [m.id, m.name]))
  return (
    <>
      <PageHeader
        title="Kategori Tiket"
        description="Kategori menentukan siapa yang menangani tiket: agen hanya melihat tiket dari kategori yang mencantumkan namanya. Kategori terbatas tidak muncul di portal."
        actions={
          <Link href="/tickets/categories/new" className={buttonVariants({ size: 'sm' })}>
            <Plus aria-hidden /> Kategori baru
          </Link>
        }
      />
      {categories.length ? (
        <Card className="relative overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th>Kategori</th>
                <th>Visibilitas</th>
                <th className="hidden md:table-cell">Kalender</th>
                <th className="hidden md:table-cell">Prioritas bawaan</th>
                <th>Agen</th>
                <th className="hidden lg:table-cell">Email tambahan</th>
                <th>Status</th>
                <th className="w-10">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => {
                const agents = c.agentIds.map((id) => names.get(id)).filter(Boolean)
                return (
                  <tr key={c.id} className="hover:bg-surface-2/50">
                    <td>
                      <Link href={`/tickets/categories/${c.id}`} className="block font-medium text-fg hover:text-primary">
                        {c.name.id}
                      </Link>
                      <span className="block font-mono text-xs text-subtle">
                        {c.key}
                        {c.name.en ? <span className="hidden sm:inline"> · {c.name.en}</span> : null}
                      </span>
                    </td>
                    <td>
                      <Pill tone={c.visibility === 'restricted' ? 'warning' : 'neutral'}>{c.visibility === 'restricted' ? 'Terbatas' : 'Publik'}</Pill>
                    </td>
                    <td className="hidden text-muted md:table-cell">{c.calendar === '24x7' ? '24×7' : 'Jam kerja'}</td>
                    <td className="hidden md:table-cell">
                      <Pill tone={priorityTone[c.defaultPriority]}>{priorityLabel(c.defaultPriority)}</Pill>
                    </td>
                    <td className="text-muted">
                      <span className="flex flex-col items-start gap-1">
                        <span className="whitespace-nowrap" title={agents.join(', ') || 'Belum ada agen'}>
                          {agents.length ? `${agents.length} agen` : '—'}
                        </span>
                        {c.autoAssign ? (
                          <span title="Penugasan otomatis bergiliran (round-robin) ke agen kategori ini">
                            <Pill tone="primary">Round-robin</Pill>
                          </span>
                        ) : null}
                        {c.notifyEmails.length ? (
                          <span className="text-xs text-subtle lg:hidden" title={c.notifyEmails.join(', ')}>
                            +{c.notifyEmails.length} email notifikasi
                          </span>
                        ) : null}
                      </span>
                    </td>
                    <td className="hidden max-w-56 text-xs text-muted lg:table-cell">
                      {c.notifyEmails.length ? (
                        <ul className="flex flex-col gap-0.5">
                          {c.notifyEmails.map((e) => (
                            <li key={e} className="truncate font-mono" title={e}>
                              {e}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-subtle">—</span>
                      )}
                    </td>
                    <td>
                      <Pill tone={c.active ? 'success' : 'neutral'}>{c.active ? 'Aktif' : 'Nonaktif'}</Pill>
                    </td>
                    <td>
                      <Link
                        href={`/tickets/categories/${c.id}`}
                        aria-label={`Ubah ${c.name.id}`}
                        className="inline-flex size-8 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg"
                      >
                        <ChevronRight className="size-4" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState title="Belum ada kategori." description="Buat kategori agar pelanggan dapat membuka tiket." />
      )}
    </>
  )
}
