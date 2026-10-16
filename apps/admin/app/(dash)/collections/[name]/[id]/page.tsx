import { can } from '@df18/auth/permissions'
import { collections, getCollectionItem } from '@df18/db/admin'
import { getServices } from '@df18/db'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { CollectionEditor } from '@/components/collections/collection-editor'
import type { JsonSchema } from '@/components/form/json-schema'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { collectionMeta, isCollection } from '@/lib/collections'
import { idText } from '@/lib/format'

export const metadata: Metadata = { title: 'Ubah' }

export default async function CollectionItemPage(props: PageProps<'/collections/[name]/[id]'>) {
  const { name, id } = await props.params
  if (!isCollection(name)) notFound()
  const meta = collectionMeta[name]
  const staff = await requireStaff(meta.read)
  const isNew = id === 'new'
  if (isNew && (!can(staff.role, meta.write) || name === 'pillars')) notFound()
  const item = isNew ? null : await getCollectionItem(name, id)
  if (!isNew && !item) notFound()
  // JSON round-trip: client components only accept plain objects.
  const schema = JSON.parse(JSON.stringify(z.toJSONSchema(collections[name].schema, { io: 'input', unrepresentable: 'any' }))) as JsonSchema
  const services = name === 'services' ? [] : (await getServices()).map((s) => ({ pillar: s.pillar, slug: s.slug, label: idText(s.name) }))
  const { id: _id, createdAt: _c, updatedAt: _u, key: _k, lastFetchedAt: _f, lastStatus: _s, lastError: _e, etag: _t, lastModified: _m, ...value } = (item ?? {}) as Record<string, unknown>
  const keepKey = name === 'pillars' || name === 'feeds'
  return (
    <>
      <PageHeader
        back={
          <Link href={name === 'pillars' || name === 'services' ? '/solutions' : `/collections/${name}`} className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> {name === 'pillars' || name === 'services' ? 'Pilar & Layanan' : meta.title}
          </Link>
        }
        title={isNew ? `Tambah ${meta.singular}` : idText((item as Record<string, unknown>).name) || meta.singular}
        description={item && name === 'feeds' && (item as Record<string, unknown>).lastError ? `Error terakhir: ${String((item as Record<string, unknown>).lastError)}` : undefined}
      />
      <CollectionEditor
        name={name}
        id={isNew ? null : id}
        schema={schema}
        initial={JSON.parse(JSON.stringify(keepKey && item ? { ...value, key: (item as Record<string, unknown>).key } : value))}
        canWrite={can(staff.role, meta.write)}
        canDelete={!isNew && name !== 'pillars' && can(staff.role, meta.del)}
        services={services}
      />
    </>
  )
}
