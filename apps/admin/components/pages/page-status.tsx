import { Pill } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'

/** Status pills for a CMS page (list + editor). */
export function PageStatusPills({
  status,
  hasDraft,
  publishAt,
}: {
  status: string
  hasDraft: boolean
  publishAt?: string | null
}) {
  const live = status === 'published'
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {live ? <Pill tone="success">Terbit</Pill> : <Pill tone="neutral">Draf belum terbit</Pill>}
      {live && hasDraft ? <Pill tone="warning">Ada perubahan draf</Pill> : null}
      {publishAt ? <Pill tone="primary">Terjadwal {formatDateTime(publishAt)}</Pill> : null}
    </span>
  )
}
