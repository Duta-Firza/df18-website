import { listCategories } from '@df18/ticketing/queries'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { CannedForm } from '@/components/tickets/canned-form'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Template balasan baru' }

export default async function NewCannedPage() {
  await requireStaff({ ticket: ['manage'] })
  const categories = await listCategories()
  return (
    <>
      <PageHeader
        back={
          <Link href="/tickets/canned" className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> Template Balasan
          </Link>
        }
        title="Template baru"
      />
      <CannedForm canned={null} categories={categories.map((c) => ({ value: c.id, label: c.name.id }))} />
    </>
  )
}
