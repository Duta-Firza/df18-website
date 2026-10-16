import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CategoryForm } from '@/components/tickets/category-form'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { agentOptions } from '@/lib/tickets'

export const metadata: Metadata = { title: 'Kategori tiket baru' }

export default async function NewTicketCategoryPage() {
  await requireStaff({ ticket: ['manage'] })
  return (
    <>
      <PageHeader
        back={
          <Link href="/tickets/categories" className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> Kategori Tiket
          </Link>
        }
        title="Kategori baru"
      />
      <CategoryForm category={null} agents={await agentOptions()} />
    </>
  )
}
