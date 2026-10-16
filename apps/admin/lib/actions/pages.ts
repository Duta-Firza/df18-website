'use server'

import { sites, type Site } from '@df18/content/blocks'
import {
  createPage,
  deletePage,
  discardPageDraft,
  getPageAdmin,
  getRevision,
  listPagesAdmin,
  listRevisions,
  publishPage,
  recordAudit,
  savePageDraft,
  schedulePage,
  unpublishPage,
  type PageDraft,
} from '@df18/db/admin'
import { z } from 'zod'
import { pagePublicPath, previewUrl, siteBase } from '@/components/pages/public-urls'
import { runAction } from './helpers'

/** Cache tags the public site uses for a page. */
const pageTags = (site: Site, slug: string) => [`page:${site}:${slug}`, 'pages']
const entity = (id: string, p: { site: string; slug: string }) => ({
  type: 'page',
  id,
  label: `${p.site}/${p.slug}`,
})

/** Editable content of a page as the editor handles it (blocks loosely typed; the server validates). */
export type PageContent = {
  title: Record<string, unknown>
  seo?: Record<string, unknown>
  blocks: { id: string; type: string; data: Record<string, unknown> }[]
}

async function loadPage(id: string) {
  const page = await getPageAdmin(id).catch(() => null)
  if (!page) throw new Error('Halaman tidak ditemukan.')
  return page
}

/** A ZodError for one field, so runAction returns it as a field error. */
const fieldError = (path: string, message: string) =>
  new z.ZodError([{ code: 'custom', path: [path], message, input: undefined }])

/** First path segments that belong to dedicated routes of the public site. */
const reserved: Record<Site, string[]> = {
  corporate: ['api', 'id', 'en', 'csirt', 'solutions', 'newsroom', 'styleguide', 'media', 'home'],
  csirt: ['api', 'id', 'en', 'home'],
}

const createInput = z.object({
  site: z.enum(sites),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/,
      'Gunakan huruf kecil, angka, tanda hubung (-) atau garis miring (/).',
    ),
  title: z.object({
    id: z.string().trim().min(1, 'Judul (ID) wajib diisi.'),
    en: z
      .string()
      .trim()
      .optional()
      .transform((v) => v || undefined),
  }),
})

export async function createPageAction(input: unknown) {
  return runAction({ content: ['write'] }, async ({ actor }) => {
    const data = createInput.parse(input)
    if (reserved[data.site].includes(data.slug.split('/')[0]!))
      throw fieldError('slug', 'Slug ini dipakai oleh rute bawaan situs.')
    const existing = await listPagesAdmin()
    if (existing.some((p) => p.site === data.site && p.slug === data.slug))
      throw fieldError('slug', 'Slug sudah dipakai di situs ini.')
    const id = await createPage(data, actor)
    await recordAudit(actor, 'page.create', entity(id, data))
    return { data: { id }, message: 'Halaman dibuat sebagai draf.' }
  })
}

export async function savePageDraftAction(id: string, input: unknown) {
  return runAction({ content: ['write'] }, async ({ actor }) => {
    const page = await loadPage(id)
    await savePageDraft(id, input, actor)
    await recordAudit(actor, 'page.update', entity(id, page))
    return { data: undefined, message: 'Draf tersimpan.' }
  })
}

/** Signed preview link for the page's current draft (save the draft first). */
export async function pagePreviewUrlAction(id: string) {
  return runAction({ content: ['read'] }, async () => {
    const page = await loadPage(id)
    return { data: previewUrl(siteBase(page.site), pagePublicPath(page.site, page.slug)) }
  })
}

export async function publishPageAction(id: string) {
  return runAction({ content: ['publish'] }, async ({ actor }) => {
    await loadPage(id)
    const key = await publishPage(id, actor)
    await recordAudit(actor, 'page.publish', entity(id, key))
    return { data: undefined, tags: pageTags(key.site, key.slug), message: 'Halaman diterbitkan.' }
  })
}

export async function schedulePageAction(id: string, publishAt: string) {
  return runAction({ content: ['publish'] }, async ({ actor }) => {
    const at = z.iso.datetime({ offset: true }).parse(publishAt)
    const date = new Date(at)
    if (date.getTime() <= Date.now())
      throw fieldError('publishAt', 'Waktu terbit harus di masa depan.')
    const page = await loadPage(id)
    await schedulePage(id, date)
    await recordAudit(actor, 'page.schedule', entity(id, page), { publishAt: date.toISOString() })
    return { data: undefined, message: 'Penerbitan dijadwalkan.' }
  })
}

export async function cancelPageScheduleAction(id: string) {
  return runAction({ content: ['publish'] }, async ({ actor }) => {
    const page = await loadPage(id)
    await schedulePage(id, null)
    await recordAudit(actor, 'page.unschedule', entity(id, page))
    return { data: undefined, tags: pageTags(page.site, page.slug), message: 'Jadwal dibatalkan.' }
  })
}

/** Drop the draft; returns what the editor should show now (the published version). */
export async function discardPageDraftAction(id: string) {
  return runAction({ content: ['write'] }, async ({ actor }) => {
    const page = await loadPage(id)
    await discardPageDraft(id)
    await recordAudit(actor, 'page.discard', entity(id, page))
    const fresh = await loadPage(id)
    return { data: fresh.editing as unknown as PageContent, message: 'Draf dibuang.' }
  })
}

export async function unpublishPageAction(id: string) {
  return runAction({ content: ['publish'] }, async ({ actor }) => {
    const page = await loadPage(id)
    if (page.slug === 'home') throw new Error('Halaman beranda tidak dapat ditarik dari situs.')
    await unpublishPage(id)
    await recordAudit(actor, 'page.unpublish', entity(id, page))
    return {
      data: undefined,
      tags: pageTags(page.site, page.slug),
      message: 'Halaman ditarik dari situs.',
    }
  })
}

export async function deletePageAction(id: string) {
  return runAction({ content: ['delete'] }, async ({ actor }) => {
    const key = await deletePage(id)
    if (!key) throw new Error('Halaman tidak ditemukan.')
    await recordAudit(actor, 'page.delete', entity(id, key))
    return { data: undefined, tags: pageTags(key.site, key.slug), message: 'Halaman dihapus.' }
  })
}

export type PageRevisionSummary = { id: string; at: string; note?: string; email?: string }

export async function listPageRevisionsAction(id: string) {
  return runAction({ content: ['read'] }, async () => {
    const revisions = await listRevisions('page', id)
    return {
      data: revisions.map((r) => {
        const rev = r as { id: string; at?: string; note?: string; by?: { email?: string } }
        return {
          id: rev.id,
          at: String(rev.at ?? ''),
          note: rev.note,
          email: rev.by?.email,
        } satisfies PageRevisionSummary
      }),
    }
  })
}

/** Snapshot of a revision ({ title, seo, blocks }) to load into the editor. */
export async function getPageRevisionAction(pageId: string, revisionId: string) {
  return runAction({ content: ['read'] }, async () => {
    if (!/^[a-f0-9]{24}$/i.test(revisionId)) throw new Error('Revisi tidak ditemukan.')
    const rev = (await getRevision(revisionId)) as {
      entityType?: string
      entityId?: string
      snapshot?: Partial<PageDraft>
    } | null
    if (!rev || rev.entityType !== 'page' || rev.entityId !== pageId || !rev.snapshot)
      throw new Error('Revisi tidak ditemukan.')
    const { title, seo, blocks } = rev.snapshot
    return {
      data: {
        title,
        seo: seo ?? { noindex: false },
        blocks: blocks ?? [],
      } as unknown as PageContent,
    }
  })
}
