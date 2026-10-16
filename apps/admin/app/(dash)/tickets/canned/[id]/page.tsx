import { getCannedResponse, listCategories } from '@df18/ticketing/queries'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CannedForm } from '@/components/tickets/canned-form'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Ubah template balasan' }

export default async function EditCannedPage(props: PageProps<'/tickets/canned/[id]'>) {
  await requireStaff({ ticket: ['manage'] })
  const [canned, categories] = await Promise.all([getCannedResponse((await props.params).id), listCategories()])
  if (!canned) notFound()
  return (
    <>
      <PageHeader
        back={
          <Link href="/tickets/canned" className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> Template Balasan
          </Link>
        }
        title={canned.title}
      />
      <CannedForm key={JSON.stringify(canned)} canned={canned} categories={categories.map((c) => ({ value: c.id, label: c.name.id }))} />
    </>
  )
}
