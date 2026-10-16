import { buttonVariants } from '@df18/ui/components/button'
import { listCannedResponses, listCategories } from '@df18/ticketing/queries'
import { ChevronRight, Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, EmptyState, PageHeader, Pill, tableClass } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Template Balasan' }

export default async function CannedResponsesPage() {
  await requireStaff({ ticket: ['manage'] })
  const [items, categories] = await Promise.all([listCannedResponses(), listCategories()])
  const names = new Map(categories.map((c) => [c.id, c.name.id]))
  return (
    <>
      <PageHeader
        title="Template Balasan"
        description="Potongan teks siap pakai untuk balasan agen, dalam Bahasa Indonesia dan Inggris."
        actions={
          <Link href="/tickets/canned/new" className={buttonVariants({ size: 'sm' })}>
            <Plus aria-hidden /> Template baru
          </Link>
        }
      />
      {items.length ? (
        <Card className="relative overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th>Template</th>
                <th className="hidden md:table-cell">Bahasa</th>
                <th>Kategori</th>
                <th>Status</th>
                <th className="w-10">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => {
                const cats = c.categoryIds.map((id) => names.get(id)).filter(Boolean)
                return (
                  <tr key={c.id} className="hover:bg-surface-2/50">
                    <td className="max-w-xl">
                      <Link href={`/tickets/canned/${c.id}`} className="block font-medium text-fg hover:text-primary">
                        {c.title}
                      </Link>
                      <span className="line-clamp-2 text-xs text-subtle">{c.body.id}</span>
                    </td>
                    <td className="hidden font-mono text-xs text-muted md:table-cell">{c.body.en ? 'ID · EN' : 'ID'}</td>
                    <td className="max-w-56 text-muted">
                      <span className="line-clamp-2">{cats.length ? cats.join(', ') : 'Semua kategori'}</span>
                    </td>
                    <td>
                      <Pill tone={c.active ? 'success' : 'neutral'}>{c.active ? 'Aktif' : 'Nonaktif'}</Pill>
                    </td>
                    <td>
                      <Link
                        href={`/tickets/canned/${c.id}`}
                        aria-label={`Ubah ${c.title}`}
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
        <EmptyState title="Belum ada template." description="Template mempercepat balasan yang sering dipakai." />
      )}
    </>
  )
}
