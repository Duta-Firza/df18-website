'use server'

import {
  deleteMedia,
  listMedia,
  recordAudit,
  updateMediaMeta,
  type MediaKind,
} from '@df18/db/admin'
import { getStorage } from '@df18/storage'
import {
  MEDIA_PAGE_SIZE,
  type MediaFilter,
  type MediaItem,
  type MediaPage,
} from '@/components/media/types'
import { toMediaItem } from '@/lib/media'
import { runAction } from './helpers'

/** One page of the library (newest first), for the media page and the picker dialog. */
export async function listMediaAction({
  q,
  filter,
  page,
}: {
  q?: string
  filter?: MediaFilter
  page?: number
}) {
  return runAction<MediaPage>({ media: ['read'] }, async () => {
    const kind: MediaKind | undefined =
      filter === 'image' || filter === 'document' ? filter : undefined
    const res = await listMedia({
      q: typeof q === 'string' ? q : undefined,
      kind,
      page: Number(page) || 1,
      pageSize: MEDIA_PAGE_SIZE,
    })
    return { data: { ...res, items: res.items.map(toMediaItem) } }
  })
}

/** Update alt text (ID/EN) and folder. */
export async function updateMediaAction(
  id: string,
  input: { alt: { id: string; en: string }; folder: string },
) {
  return runAction<MediaItem>({ media: ['write'] }, async ({ actor }) => {
    const res = await updateMediaMeta(id, input)
    if (!res) throw new Error('Media tidak ditemukan.')
    const { before, after } = res
    await recordAudit(
      actor,
      'media.update',
      { type: 'media', id, label: after.filename },
      {
        alt: { from: before.alt, to: after.alt },
        folder: { from: before.folder, to: after.folder },
      },
    )
    return { data: toMediaItem(after), message: 'Tersimpan.' }
  })
}

/**
 * Delete the record and the stored file. Content that still points at the URL will show a broken
 * image, so the UI asks the editor to check usage first.
 */
export async function deleteMediaAction(id: string) {
  return runAction({ media: ['delete'] }, async ({ actor }) => {
    const media = await deleteMedia(id)
    if (!media) throw new Error('Media tidak ditemukan.')
    try {
      if (media.driver === getStorage().name) await getStorage().delete(media.key)
      else
        console.warn(
          `[media] ${media.key} is stored with driver "${media.driver}"; file left in place`,
        )
    } catch (error) {
      console.error('[media] file delete failed', media.key, error)
    }
    await recordAudit(
      actor,
      'media.delete',
      { type: 'media', id, label: media.filename },
      { key: media.key, mime: media.mime, size: media.size },
    )
    return { data: undefined, message: 'Media dihapus.' }
  })
}
