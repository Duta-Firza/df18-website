'use server'

import { can } from '@df18/auth/permissions'
import { deletePost, getPostAdmin, recordAudit, savePost } from '@df18/db/admin'
import { z } from 'zod'
import { postPublicPath, previewUrl } from '@/components/pages/public-urls'
import { WEB_URL } from '@/lib/env'
import { runAction } from './helpers'

/**
 * How to save a post:
 * - `draft`: not public (keeps any previous publish date for reference);
 * - `publish`: public now (an already-live post keeps its original date);
 * - `schedule`: public from `publishAt` (future);
 * - `keep`: save content without changing status/date.
 */
export type PostSaveMode = 'draft' | 'publish' | 'schedule' | 'keep'

const tagsFor = (slug: string, previousSlug?: string | null) => [
  'posts',
  `post:${slug}`,
  ...(previousSlug && previousSlug !== slug ? [`post:${previousSlug}`] : []),
]
const fieldError = (path: string, message: string) =>
  new z.ZodError([{ code: 'custom', path: [path], message, input: undefined }])

type StoredPost = { id: string; slug: string; status?: string; publishedAt?: string | null }

async function loadPost(id: string): Promise<StoredPost> {
  const post = (await getPostAdmin(id).catch(() => null)) as StoredPost | null
  if (!post) throw new Error('Artikel tidak ditemukan.')
  return post
}

export async function savePostAction(
  id: string | null,
  input: unknown,
  mode: PostSaveMode,
  publishAt?: string,
) {
  return runAction({ content: ['write'] }, async ({ staff, actor }) => {
    const before = id ? await loadPost(id) : null
    const now = Date.now()
    const prevAt = before?.publishedAt ? new Date(before.publishedAt) : null
    const wasPublic = before?.status === 'published'
    const wasLive = wasPublic && !!prevAt && prevAt.getTime() <= now

    let status: 'draft' | 'published'
    let publishedAt: Date | null
    switch (mode) {
      case 'draft':
        status = 'draft'
        publishedAt = prevAt
        break
      case 'publish':
        status = 'published'
        publishedAt = wasLive ? prevAt : new Date(now)
        break
      case 'schedule': {
        const at = new Date(z.iso.datetime({ offset: true }).parse(publishAt))
        if (at.getTime() <= now)
          throw fieldError('publishedAt', 'Waktu terbit harus di masa depan.')
        status = 'published'
        publishedAt = at
        break
      }
      default:
        status = wasPublic ? 'published' : 'draft'
        publishedAt = prevAt
    }
    // Changing what the public sees (or will see) needs the publish permission.
    if ((status === 'published' || wasPublic) && !can(staff.role, { content: ['publish'] })) {
      throw new Error('Anda tidak memiliki izin menerbitkan artikel.')
    }

    const saved = await savePost(id, input, { status, publishedAt }, actor).catch(
      (error: unknown) => {
        if (error instanceof Error && error.message.startsWith('Slug sudah dipakai'))
          throw fieldError('slug', 'Slug sudah dipakai artikel lain.')
        throw error
      },
    )

    const verb =
      mode === 'schedule'
        ? 'schedule'
        : mode === 'publish' && !wasLive
          ? 'publish'
          : id
            ? 'update'
            : 'create'
    const entity = { type: 'post', id: saved.id, label: saved.slug }
    if (!id && verb !== 'create') await recordAudit(actor, 'post.create', entity)
    await recordAudit(actor, `post.${verb}`, entity, {
      status,
      publishedAt: publishedAt?.toISOString() ?? null,
    })

    const message =
      mode === 'schedule'
        ? 'Artikel dijadwalkan.'
        : mode === 'publish'
          ? wasLive
            ? 'Perubahan diterbitkan.'
            : 'Artikel diterbitkan.'
          : status === 'draft'
            ? 'Disimpan sebagai draf.'
            : 'Perubahan disimpan.'
    return {
      data: { id: saved.id, slug: saved.slug },
      // Only revalidate when the public site is (or was) affected.
      tags:
        status === 'published' || wasPublic ? tagsFor(saved.slug, saved.previousSlug) : undefined,
      message,
    }
  })
}

/** Signed preview link for the saved version of a post (works for drafts and scheduled posts). */
export async function postPreviewUrlAction(id: string) {
  return runAction({ content: ['read'] }, async () => {
    const post = await loadPost(id)
    return { data: previewUrl(WEB_URL, postPublicPath(post.slug)) }
  })
}

export async function deletePostAction(id: string) {
  return runAction({ content: ['delete'] }, async ({ actor }) => {
    const deleted = await deletePost(id, actor).catch(() => null)
    if (!deleted) throw new Error('Artikel tidak ditemukan.')
    await recordAudit(actor, 'post.delete', { type: 'post', id, label: deleted.slug })
    return { data: undefined, tags: tagsFor(deleted.slug), message: 'Artikel dihapus.' }
  })
}
