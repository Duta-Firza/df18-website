import { blockSchema, pageSchema, type Block, type Site } from '@df18/content/blocks'
import { z } from 'zod'
import { connectDb } from '../../connection'
import { PageModel } from '../../models'
import { saveRevision } from './audit'
import { assertId, withId, type Actor } from './util'

const draftSchema = z.object({
  title: pageSchema.shape.title,
  seo: pageSchema.shape.seo,
  blocks: z.array(blockSchema),
})
export type PageDraft = z.input<typeof draftSchema>

export type AdminPageSummary = {
  id: string
  site: Site
  slug: string
  title: { id: string; en?: string }
  status: string
  hasDraft: boolean
  publishAt?: string
  publishedAt?: string
  updatedAt: string
}

export async function listPagesAdmin(): Promise<AdminPageSummary[]> {
  await connectDb()
  const docs = await PageModel.find({}, { blocks: 0 }).sort({ site: 1, slug: 1 }).lean()
  return docs.map((d) => ({
    id: String(d._id),
    site: d.site as Site,
    slug: d.slug,
    title: (d.draft as { title?: AdminPageSummary['title'] } | undefined)?.title ?? (d.title as AdminPageSummary['title']),
    status: d.status,
    hasDraft: Boolean(d.draft),
    publishAt: d.publishAt?.toISOString(),
    publishedAt: d.publishedAt?.toISOString(),
    updatedAt: (d.updatedAt as Date).toISOString(),
  }))
}

/** Page for editing: the draft if one exists, otherwise the published version. */
export async function getPageAdmin(id: string) {
  await connectDb()
  const doc = await PageModel.findById(assertId(id)).lean()
  if (!doc) return null
  const page = withId<Record<string, unknown>>(doc)
  const draft = doc.draft as PageDraft | undefined
  return {
    id: page.id,
    site: doc.site as Site,
    slug: doc.slug,
    status: doc.status,
    publishAt: doc.publishAt?.toISOString() ?? null,
    publishedAt: doc.publishedAt?.toISOString() ?? null,
    updatedAt: (doc.updatedAt as Date).toISOString(),
    hasDraft: Boolean(draft),
    editing: {
      title: draft?.title ?? doc.title,
      seo: draft?.seo ?? doc.seo ?? {},
      blocks: (draft?.blocks ?? doc.blocks) as Block[],
    } as PageDraft,
  }
}

export async function savePageDraft(id: string, input: unknown, actor: Actor) {
  const draft = draftSchema.parse(input)
  await connectDb()
  await PageModel.updateOne(
    { _id: assertId(id) },
    { $set: { draft: { ...draft, updatedAt: new Date(), updatedBy: { id: actor.id, email: actor.email } } } },
  )
  return draft
}

/** Make the draft live (snapshotting the version it replaces). Returns the page key for revalidation. */
export async function publishPage(id: string, actor: Actor) {
  await connectDb()
  const doc = await PageModel.findById(assertId(id)).lean()
  if (!doc) throw new Error('Page not found')
  const draft = doc.draft as PageDraft | undefined
  if (draft) {
    await saveRevision('page', id, { title: doc.title, seo: doc.seo, blocks: doc.blocks }, actor, 'before publish')
    await PageModel.updateOne(
      { _id: id },
      {
        $set: {
          title: draft.title,
          seo: draft.seo,
          blocks: draft.blocks,
          status: 'published',
          publishedAt: new Date(),
          updatedBy: { id: actor.id, email: actor.email },
        },
        $unset: { draft: 1, publishAt: 1 },
      },
    )
  } else {
    await PageModel.updateOne({ _id: id }, { $set: { status: 'published', publishedAt: new Date() }, $unset: { publishAt: 1 } })
  }
  return { site: doc.site as Site, slug: doc.slug }
}

export async function schedulePage(id: string, publishAt: Date | null) {
  await connectDb()
  await PageModel.updateOne({ _id: assertId(id) }, publishAt ? { $set: { publishAt } } : { $unset: { publishAt: 1 } })
}

export async function discardPageDraft(id: string) {
  await connectDb()
  await PageModel.updateOne({ _id: assertId(id) }, { $unset: { draft: 1, publishAt: 1 } })
}

export async function unpublishPage(id: string) {
  await connectDb()
  const doc = await PageModel.findByIdAndUpdate(assertId(id), { $set: { status: 'draft' } }, { lean: true })
  return doc ? { site: doc.site as Site, slug: doc.slug } : null
}

export async function createPage(input: { site: Site; slug: string; title: { id: string; en?: string } }, actor: Actor) {
  const parsed = pageSchema.parse({ ...input, blocks: [], status: 'draft' })
  await connectDb()
  const doc = await PageModel.create({
    ...parsed,
    draft: {
      title: parsed.title,
      seo: parsed.seo,
      blocks: [{ id: 'hero', type: 'pageHero', data: { title: parsed.title, actions: [] } }],
      updatedAt: new Date(),
      updatedBy: { id: actor.id, email: actor.email },
    },
  })
  return String(doc._id)
}

export async function deletePage(id: string) {
  await connectDb()
  const doc = await PageModel.findById(assertId(id), { site: 1, slug: 1 }).lean()
  if (!doc) return null
  if (doc.slug === 'home') throw new Error('Halaman beranda tidak dapat dihapus')
  await PageModel.deleteOne({ _id: id })
  return { site: doc.site as Site, slug: doc.slug }
}

/** The draft of a page, for authenticated preview on the public site. */
export async function getPageDraft(site: Site, slug: string) {
  await connectDb()
  const doc = await PageModel.findOne({ site, slug }).lean()
  if (!doc) return null
  const draft = (doc.draft as PageDraft | undefined) ?? { title: doc.title, seo: doc.seo, blocks: doc.blocks }
  const parsed = draftSchema.safeParse(draft)
  if (!parsed.success) return null
  return {
    site,
    slug,
    title: parsed.data.title,
    seo: parsed.data.seo,
    blocks: parsed.data.blocks as Block[],
    updatedAt: new Date().toISOString(),
  }
}

/** Publish drafts whose scheduled time has passed (worker). */
export async function publishDuePages(actor: Actor, now = new Date()) {
  await connectDb()
  const due = await PageModel.find({ publishAt: { $lte: now } }, { _id: 1 }).lean()
  const published: { site: Site; slug: string }[] = []
  for (const d of due) published.push(await publishPage(String(d._id), actor))
  return published
}
