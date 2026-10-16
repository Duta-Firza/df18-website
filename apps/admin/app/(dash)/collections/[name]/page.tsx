import { can } from '@df18/auth/permissions'
import { listCollection } from '@df18/db/admin'
import { buttonVariants } from '@df18/ui/components/button'
import { Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RefreshFeedsButton } from '@/components/collections/refresh-feeds-button'
import { Card, EmptyState, PageHeader, Pill, tableClass } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { collectionMeta, isCollection } from '@/lib/collections'
import { formatDateTime, idText } from '@/lib/format'
import { enumLabels } from '@/components/form/labels'

export async function generateMetadata(props: PageProps<'/collections/[name]'>): Promise<Metadata> {
  const { name } = await props.params
  return { title: isCollection(name) ? collectionMeta[name].title : 'Koleksi' }
}

export default async function CollectionPage(props: PageProps<'/collections/[name]'>) {
  const { name } = await props.params
  if (!isCollection(name)) notFound()
  const meta = collectionMeta[name]
  const staff = await requireStaff(meta.read)
  const items = await listCollection(name)
  const canWrite = can(staff.role, meta.write)
  const creatable = name !== 'pillars'

  const cell = (item: Record<string, unknown>, key: string) => {
    const v = item[key]
    if (key === 'active') return <Pill tone={v ? 'success' : 'neutral'}>{v ? 'Aktif' : 'Nonaktif'}</Pill>
    if (key === 'lastStatus')
      return v ? (
        <span className="flex flex-col gap-0.5">
          <Pill tone={v === 'error' ? 'danger' : 'success'}>{String(v)}</Pill>
          <span className="text-xs text-subtle">{formatDateTime(item.lastFetchedAt as string)}</span>
        </span>
      ) : (
        '—'
      )
    const text = idText(v)
    return enumLabels[text] ?? text
  }

  return (
    <>
      <PageHeader
        title={meta.title}
        description={meta.description}
        actions={
          <>
            {name === 'feeds' && canWrite ? <RefreshFeedsButton /> : null}
            {canWrite && creatable ? (
              <Link href={`/collections/${name}/new`} className={buttonVariants({ size: 'sm' })}>
                <Plus aria-hidden /> Tambah {meta.singular}
              </Link>
            ) : null}
          </>
        }
      />
      {items.length ? (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                {meta.columns.map((c) => (
                  <th key={c.key}>{c.label}</th>
                ))}
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-surface-2/50">
                  {meta.columns.map((c, i) => (
                    <td key={c.key} className={i === 0 ? 'font-medium text-fg' : 'text-muted'}>
                      {i === 0 ? (
                        <Link href={`/collections/${name}/${item.id}`} className="hover:text-primary">
                          {cell(item, c.key)}
                        </Link>
                      ) : (
                        cell(item, c.key)
                      )}
                    </td>
                  ))}
                  <td className="text-right">
                    <Link href={`/collections/${name}/${item.id}`} className="text-sm text-primary">
                      {canWrite ? 'Ubah' : 'Lihat'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState title={`Belum ada ${meta.singular}.`} />
      )}
    </>
  )
}
