import { getCategory } from '@df18/ticketing/queries'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CategoryForm } from '@/components/tickets/category-form'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { agentOptions } from '@/lib/tickets'

export const metadata: Metadata = { title: 'Ubah kategori tiket' }

export default async function EditTicketCategoryPage(props: PageProps<'/tickets/categories/[id]'>) {
  await requireStaff({ ticket: ['manage'] })
  const category = await getCategory((await props.params).id)
  if (!category) notFound()
  return (
    <>
      <PageHeader
        back={
          <Link href="/tickets/categories" className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> Kategori Tiket
          </Link>
        }
        title={category.name.id}
        description={<span className="font-mono">{category.key}</span>}
      />
      <CategoryForm key={JSON.stringify(category)} category={category} agents={await agentOptions()} />
    </>
  )
}
