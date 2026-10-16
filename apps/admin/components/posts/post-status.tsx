import { Pill } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'

export type PostState = 'draft' | 'published' | 'scheduled'

/** Published posts with a future publish time are scheduled (the public site hides them until then). */
export function postState(post: { status?: unknown; publishedAt?: unknown }): PostState {
  if (post.status !== 'published') return 'draft'
  const at = post.publishedAt ? new Date(String(post.publishedAt)).getTime() : 0
  return at > Date.now() ? 'scheduled' : 'published'
}

export function PostStatusPill({
  state,
  publishedAt,
}: {
  state: PostState
  publishedAt?: string | null
}) {
  if (state === 'published') return <Pill tone="success">Terbit</Pill>
  if (state === 'scheduled')
    return <Pill tone="primary">Terjadwal {formatDateTime(publishedAt)}</Pill>
  return <Pill tone="neutral">Draf</Pill>
}

export const postTypeLabels: Record<string, string> = {
  news: 'Berita',
  insight: 'Insight',
  advisory: 'Advisori',
}
