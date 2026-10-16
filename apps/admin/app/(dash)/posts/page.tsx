import { can } from '@df18/auth/permissions'
import { buttonVariants } from '@df18/ui/components/button'
import { listPostsAdmin } from '@df18/db/admin'
import { ChevronRight, Plus, Search } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  postState,
  PostStatusPill,
  postTypeLabels,
  type PostState,
} from '@/components/posts/post-status'
import { Card, EmptyState, PageHeader, tableClass } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/field'
import { requireStaff } from '@/lib/auth'
import { formatDateTime, idText } from '@/lib/format'

export const metadata: Metadata = { title: 'Artikel' }

const filters: { value: '' | PostState; label: string }[] = [
  { value: '', label: 'Semua status' },
  { value: 'draft', label: 'Draf' },
  { value: 'published', label: 'Terbit' },
  { value: 'scheduled', label: 'Terjadwal' },
]

type Row = {
  id: string
  slug: string
  type?: string
  title?: unknown
  status?: string
  publishedAt?: string | null
  updatedAt?: string
}

export default async function PostsPage(props: PageProps<'/posts'>) {
  const staff = await requireStaff({ content: ['read'] })
  const sp = await props.searchParams
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : ''
  const status = filters.some((f) => f.value === sp.status) ? (sp.status as PostState) : ''
  const posts = (await listPostsAdmin({
    q: q || undefined,
    status: status ? (status === 'draft' ? 'draft' : 'published') : undefined,
  })) as Row[]
  const rows = posts
    .map((p) => ({ ...p, state: postState(p) }))
    .filter((p) => !status || p.state === status)
  const canWrite = can(staff.role, { content: ['write'] })

  return (
    <>
      <PageHeader
        title="Artikel"
        description="Berita, insight, dan advisori untuk Newsroom. Artikel terjadwal tampil otomatis saat waktunya tiba."
        actions={
          canWrite ? (
            <Link href="/posts/new" className={buttonVariants({ size: 'sm' })}>
              <Plus aria-hidden /> Artikel baru
            </Link>
          ) : null
        }
      />
      <form method="get" className="flex flex-wrap items-end gap-2" role="search">
        <div className="relative min-w-60 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
            aria-hidden
          />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Cari judul atau slug…"
            aria-label="Cari artikel"
            className="pl-9"
          />
        </div>
        <Select name="status" defaultValue={status} aria-label="Filter status" className="w-auto">
          {filters.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </Select>
        <button
          type="submit"
          className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'h-[38px]' })}
        >
          Terapkan
        </button>
        {q || status ? (
          <Link
            href="/posts"
            className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'h-[38px]' })}
          >
            Reset
          </Link>
        ) : null}
      </form>
      {rows.length ? (
        <Card className="overflow-x-auto">
          <table className={tableClass}>
            <thead>
              <tr>
                <th>Judul</th>
                <th>Tipe</th>
                <th>Status</th>
                <th>Tanggal</th>
                <th className="w-10">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-surface-2/50">
                  <td className="max-w-md">
                    <Link
                      href={`/posts/${p.id}`}
                      className="block truncate font-medium text-fg hover:text-primary"
                    >
                      {idText(p.title) || p.slug}
                    </Link>
                    <span className="block truncate font-mono text-xs text-subtle">
                      /newsroom/{p.slug}
                    </span>
                  </td>
                  <td className="text-muted">{postTypeLabels[p.type ?? ''] ?? p.type}</td>
                  <td>
                    <PostStatusPill state={p.state} publishedAt={p.publishedAt} />
                  </td>
                  <td className="whitespace-nowrap text-muted">
                    {p.state === 'draft' ? (
                      <>
                        <span className="text-xs text-subtle">Diubah </span>
                        {formatDateTime(p.updatedAt)}
                      </>
                    ) : (
                      formatDateTime(p.publishedAt)
                    )}
                  </td>
                  <td>
                    <Link
                      href={`/posts/${p.id}`}
                      aria-label={`Ubah ${idText(p.title)}`}
                      className="inline-flex size-8 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg"
                    >
                      <ChevronRight className="size-4" aria-hidden />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <EmptyState
          title={q || status ? 'Tidak ada artikel yang cocok' : 'Belum ada artikel'}
          description={
            q || status
              ? 'Ubah kata kunci atau filter status.'
              : 'Tulis artikel pertama untuk Newsroom.'
          }
          action={
            canWrite && !q && !status ? (
              <Link href="/posts/new" className={buttonVariants({ size: 'sm' })}>
                <Plus aria-hidden /> Artikel baru
              </Link>
            ) : undefined
          }
        />
      )}
    </>
  )
}
