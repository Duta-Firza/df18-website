import { inScope, listCategories, staffScope } from '@df18/ticketing/queries'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { NewTicketForm } from '@/components/tickets/new-ticket-form'
import { EmptyState, PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Tiket baru' }

export default async function NewTicketPage() {
  const staff = await requireStaff({ ticket: ['write'] })
  const scope = await staffScope(staff)
  const categories = (await listCategories({ activeOnly: true })).filter((c) => inScope(scope, c.id))
  return (
    <>
      <PageHeader
        back={
          <Link href="/tickets" className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> Tiket
          </Link>
        }
        title="Tiket baru"
        description="Buka tiket atas nama pelanggan, mis. dari telepon atau email. Tiket tercatat dengan kanal Staf."
      />
      {categories.length ? (
        <NewTicketForm
          categories={categories.map((c) => ({
            value: c.id,
            label: `${c.name.id}${c.visibility === 'restricted' ? ' (terbatas)' : ''}`,
            defaultPriority: c.defaultPriority,
          }))}
        />
      ) : (
        <EmptyState title="Tidak ada kategori yang Anda tangani." description="Minta admin menambahkan Anda sebagai agen di Support → Kategori Tiket." />
      )}
    </>
  )
}
