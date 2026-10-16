import { can } from '@df18/auth/permissions'
import type { Site } from '@df18/content/blocks'
import { listPagesAdmin } from '@df18/db/admin'
import { ChevronRight, ExternalLink } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { NewPageButton } from '@/components/pages/new-page-dialog'
import { PageStatusPills } from '@/components/pages/page-status'
import { pagePublicPath, pagePublicUrl } from '@/components/pages/public-urls'
import { Card, CardHeader, EmptyState, PageHeader, tableClass } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { CSIRT_URL } from '@/lib/env'
import { formatDateTime, idText } from '@/lib/format'

export const metadata: Metadata = { title: 'Halaman' }

const siteGroups: { site: Site; title: string; description: string }[] = [
  {
    site: 'corporate',
    title: 'Situs utama',
    description: 'df18.co.id — beranda, profil perusahaan, dan halaman informasi.',
  },
  {
    site: 'csirt',
    title: 'DF18-CSIRT',
    description: CSIRT_URL
      ? `${new URL(CSIRT_URL).host} — layanan tanggap insiden.`
      : 'Bagian /csirt di situs utama — layanan tanggap insiden.',
  },
]

export default async function PagesPage() {
  const staff = await requireStaff({ content: ['read'] })
  const pages = await listPagesAdmin()
  const canWrite = can(staff.role, { content: ['write'] })

  return (
    <>
      <PageHeader
        title="Halaman"
        description="Kelola konten halaman situs. Perubahan disimpan sebagai draf dan baru tampil di situs setelah diterbitkan."
        actions={
          canWrite ? (
            <NewPageButton csirtPrefix={CSIRT_URL ? `${new URL(CSIRT_URL).host}/` : '/csirt/'} />
          ) : null
        }
      />
      {siteGroups.map((group) => {
        // Home first, then alphabetical by slug.
        const rows = pages
          .filter((p) => p.site === group.site)
          .sort(
            (a, b) =>
              Number(b.slug === 'home') - Number(a.slug === 'home') || a.slug.localeCompare(b.slug),
          )
        return (
          <Card key={group.site}>
            <CardHeader title={group.title} description={group.description} />
            {rows.length ? (
              <div className="overflow-x-auto">
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th>Judul</th>
                      <th>Path publik</th>
                      <th>Status</th>
                      <th>Diperbarui</th>
                      <th className="w-10">
                        <span className="sr-only">Aksi</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((p) => {
                      const live = p.status === 'published'
                      return (
                        <tr key={p.id} className="hover:bg-surface-2/50">
                          <td>
                            <Link
                              href={`/pages/${p.id}`}
                              className="font-medium text-fg hover:text-primary"
                            >
                              {idText(p.title) || p.slug}
                            </Link>
                          </td>
                          <td>
                            {live ? (
                              <a
                                href={pagePublicUrl(p.site, p.slug)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-xs text-muted hover:text-fg"
                              >
                                {pagePublicPath(p.site, p.slug)}
                                <ExternalLink className="size-3" aria-hidden />
                                <span className="sr-only">(buka situs di tab baru)</span>
                              </a>
                            ) : (
                              <span className="font-mono text-xs text-subtle">
                                {pagePublicPath(p.site, p.slug)}
                              </span>
                            )}
                          </td>
                          <td>
                            <PageStatusPills
                              status={p.status}
                              hasDraft={p.hasDraft}
                              publishAt={p.publishAt}
                            />
                          </td>
                          <td className="whitespace-nowrap text-muted">
                            {formatDateTime(p.updatedAt)}
                          </td>
                          <td>
                            <Link
                              href={`/pages/${p.id}`}
                              aria-label={`Ubah ${idText(p.title)}`}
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
              </div>
            ) : (
              <div className="p-5">
                <EmptyState
                  title="Belum ada halaman"
                  description="Buat halaman baru untuk situs ini."
                />
              </div>
            )}
          </Card>
        )
      })}
    </>
  )
}
