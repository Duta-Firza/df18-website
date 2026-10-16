import { can } from '@df18/auth/permissions'
import { listCollection } from '@df18/db/admin'
import { Icon } from '@df18/ui/components/icon'
import { buttonVariants } from '@df18/ui/components/button'
import type { IconName } from '@df18/content'
import { Pencil, Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardHeader, PageHeader, Pill } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { idText } from '@/lib/format'

export const metadata: Metadata = { title: 'Pilar & Layanan' }

export default async function SolutionsPage() {
  const staff = await requireStaff({ content: ['read'] })
  const [pillars, services] = await Promise.all([listCollection('pillars'), listCollection('services')])
  const canWrite = can(staff.role, { content: ['write'] })
  return (
    <>
      <PageHeader
        title="Pilar & Layanan"
        description="Tiga pilar bisnis dan layanannya. Perubahan langsung tampil di menu, beranda, dan halaman solusi."
        actions={
          canWrite ? (
            <Link href="/collections/services/new" className={buttonVariants({ size: 'sm' })}>
              <Plus aria-hidden /> Tambah layanan
            </Link>
          ) : null
        }
      />
      <div className="grid gap-6">
        {pillars.map((p) => {
          const list = services.filter((s) => s.pillar === p.key)
          return (
            <Card key={p.id}>
              <CardHeader
                title={
                  <span className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon name={p.icon as IconName} className="size-4" />
                    </span>
                    {idText(p.name)}
                    {p.draft ? <Pill tone="warning">draf</Pill> : null}
                  </span>
                }
                description={idText(p.tagline)}
                actions={
                  <Link href={`/collections/pillars/${p.id}`} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
                    <Pencil aria-hidden /> {canWrite ? 'Ubah pilar' : 'Lihat'}
                  </Link>
                }
              />
              <ul className="divide-y divide-line">
                {list.map((s) => (
                  <li key={s.id}>
                    <Link href={`/collections/services/${s.id}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-surface-2/60">
                      <Icon name={s.icon as IconName} className="size-4 text-subtle" />
                      <span className="flex-1 text-fg">{idText(s.name)}</span>
                      {s.draft ? <Pill tone="warning">draf</Pill> : null}
                      <span className="font-mono text-xs text-subtle">/{String(s.slug)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>
    </>
  )
}
