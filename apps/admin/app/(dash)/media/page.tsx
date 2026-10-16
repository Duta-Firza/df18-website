import { can } from '@df18/auth/permissions'
import { listMedia } from '@df18/db/admin'
import type { Metadata } from 'next'
import { MediaLibrary } from '@/components/media/media-library'
import { MEDIA_PAGE_SIZE } from '@/components/media/types'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { toMediaItem } from '@/lib/media'

export const metadata: Metadata = { title: 'Media' }

export default async function MediaPage() {
  const staff = await requireStaff({ media: ['read'] })
  const first = await listMedia({ page: 1, pageSize: MEDIA_PAGE_SIZE })
  return (
    <>
      <PageHeader
        title="Media"
        description="Gambar dan dokumen untuk halaman, artikel, dan logo. File identik otomatis dipakai ulang; maks. 10 MB per file."
      />
      <MediaLibrary
        initial={{ ...first, items: first.items.map(toMediaItem) }}
        canWrite={can(staff.role, { media: ['write'] })}
        canDelete={can(staff.role, { media: ['delete'] })}
      />
    </>
  )
}
