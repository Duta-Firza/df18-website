import { html, privacyAnalyticsHtml } from '@df18/content/seed'
import { PageModel, SettingsModel, TicketCategoryModel } from '../models'

/**
 * Idempotent content/data changes that ship with new features (run by `pnpm db:migrate` after the
 * indexes). Each step checks before it writes, so re-running is safe and edits made in the CMS are
 * kept.
 */
/** `null` when there was nothing to do; `tags` are public-site cache tags the change invalidates. */
type Step = { name: string; run: () => Promise<{ message: string; tags?: string[] } | null> }

type StoredBlock = { id: string; type: string; data: Record<string, unknown> }

const incidentFormBlock: StoredBlock = {
  id: 'incident-form',
  type: 'incidentForm',
  data: {
    eyebrow: { id: 'Formulir aduan insiden siber', en: 'Cyber incident report form' },
    title: { id: 'Laporkan insiden ke DF18-CSIRT', en: 'Report an incident to DF18-CSIRT' },
    description: {
      id: 'Isi formulir berikut sesuai RFC 2350 DF18-CSIRT. Laporan langsung masuk ke tim CSIRT dan Anda menerima ID pelacakan melalui e-mail.',
      en: 'Complete this form as described in the DF18-CSIRT RFC 2350. Your report goes straight to the CSIRT team and you receive a tracking ID by email.',
    },
  },
}

/** Insert the block after the page hero (or first) unless the page already has one. */
function withIncidentForm(blocks: StoredBlock[]): StoredBlock[] | null {
  if (blocks.some((b) => b.type === 'incidentForm')) return null
  const at = blocks.findIndex((b) => b.type === 'pageHero') + 1
  const next = [...blocks]
  next.splice(at, 0, incidentFormBlock)
  // The hero's first action points to the form instead of composing an email.
  const hero = next.find((b) => b.type === 'pageHero')
  const actions = (hero?.data.actions as { href: string; label: unknown; variant?: string }[] | undefined) ?? []
  if (hero && !actions.some((a) => a.href === '#incident-form')) {
    hero.data = {
      ...hero.data,
      actions: [
        { label: { id: 'Isi formulir laporan', en: 'Fill in the report form' }, href: '#incident-form', variant: 'danger' },
        ...actions.map((a) => (a.href.startsWith('mailto:') ? { ...a, variant: 'secondary' } : a)),
      ],
    }
  }
  return next
}

type DocNode = { type?: string; text?: string; content?: DocNode[] }
const textOf = (node: DocNode): string => node.text ?? (node.content ?? []).map(textOf).join('')

/** Insert the analytics subsection before section 3 of a policy document (null when already there). */
function withAnalyticsSection(doc: DocNode | undefined, section: DocNode, marker: RegExp): DocNode | null {
  if (!doc?.content) return null
  if (doc.content.some((n) => n.type === 'heading' && marker.test(textOf(n)))) return null
  const at = doc.content.findIndex((n) => n.type === 'heading' && /^3\./.test(textOf(n).trim()))
  const content = [...doc.content]
  content.splice(at < 0 ? content.length : at, 0, ...(section.content ?? []))
  return { ...doc, content }
}

type RichBlockData = { content?: { id?: DocNode; en?: DocNode } }

function withAnalyticsPolicy(blocks: StoredBlock[]): StoredBlock[] | null {
  const section = html(privacyAnalyticsHtml.id, privacyAnalyticsHtml.en) as { id: DocNode; en?: DocNode }
  let changed = false
  const next = blocks.map((b) => {
    if (b.id !== 'policy' || b.type !== 'richText') return b
    const data = b.data as RichBlockData
    const id = withAnalyticsSection(data.content?.id, section.id, /analitik pengunjung/i)
    const en = section.en ? withAnalyticsSection(data.content?.en, section.en, /visitor analytics/i) : null
    if (!id && !en) return b
    changed = true
    return { ...b, data: { ...b.data, content: { ...data.content, ...(id ? { id } : {}), ...(en ? { en } : {}) } } }
  })
  return changed ? next : null
}

/** Replace a sentence inside text nodes; null when nothing changed. */
function replaceText(node: DocNode, from: string, to: string): DocNode | null {
  if (node.text?.includes(from)) return { ...node, text: node.text.replace(from, to) }
  if (!node.content) return null
  let changed = false
  const content = node.content.map((child) => {
    const next = replaceText(child, from, to)
    if (next) changed = true
    return next ?? child
  })
  return changed ? { ...node, content } : null
}

/** Wording fixes in the analytics subsection: [locale, old sentence, new sentence]. */
const analyticsWording: ['id' | 'en', string, string][] = [
  [
    'id',
    'serta event seperti pengiriman formulir (tanpa isi formulir).',
    'serta event seperti pengiriman formulir. Untuk event, yang dicatat hanya pilihan kategori (misalnya topik pesan, kategori tiket, tingkat dampak, atau nilai penilaian), tidak pernah isi formulir.',
  ],
  [
    'en',
    'and events such as form submissions (without the form contents).',
    'and events such as form submissions. For events we record only the selected category (for example the message topic, ticket category, impact level, or rating), never the form contents.',
  ],
]

function withAnalyticsWording(blocks: StoredBlock[]): StoredBlock[] | null {
  let changed = false
  const next = blocks.map((b) => {
    if (b.id !== 'policy' || b.type !== 'richText') return b
    const data = b.data as RichBlockData
    const content = { ...data.content }
    for (const [locale, from, to] of analyticsWording) {
      const doc = content[locale]
      const updated = doc ? replaceText(doc, from, to) : null
      if (updated) {
        content[locale] = updated
        changed = true
      }
    }
    return { ...b, data: { ...b.data, content } }
  })
  return changed ? next : null
}

export const dataMigrations: Step[] = [
  {
    name: 'csirt report page: incident form block',
    run: async () => {
      const page = await PageModel.findOne({ site: 'csirt', slug: 'report-incident' }).lean<{
        _id: unknown
        blocks?: StoredBlock[]
        draft?: { blocks?: StoredBlock[] } | null
      }>()
      if (!page) return null
      const set: Record<string, unknown> = {}
      const published = withIncidentForm(page.blocks ?? [])
      if (published) set.blocks = published
      const draft = page.draft?.blocks ? withIncidentForm(page.draft.blocks) : null
      if (draft) set['draft.blocks'] = draft
      if (!Object.keys(set).length) return null
      await PageModel.updateOne({ _id: page._id }, { $set: set })
      return { message: 'added', tags: ['pages', 'page:csirt:report-incident'] }
    },
  },
  {
    name: 'csirt-incident category: notify the CSIRT mailbox',
    run: async () => {
      const category = await TicketCategoryModel.findOne({ key: 'csirt-incident' }).lean<{ _id: unknown; notifyEmails?: string[] }>()
      if (!category || category.notifyEmails?.length) return null
      const settings = await SettingsModel.findOne({ key: 'global' }).lean<{ value?: { csirt?: { email?: string } } }>()
      const email = settings?.value?.csirt?.email ?? 'sirt@csirt.df18.co.id'
      await TicketCategoryModel.updateOne({ _id: category._id }, { $set: { notifyEmails: [email] } })
      return { message: `notifyEmails = ${email}` }
    },
  },
  {
    name: 'privacy policy: visitor analytics section',
    run: async () => {
      const page = await PageModel.findOne({ site: 'corporate', slug: 'privacy-policy' }).lean<{
        _id: unknown
        blocks?: StoredBlock[]
        draft?: { blocks?: StoredBlock[] } | null
      }>()
      if (!page) return null
      const set: Record<string, unknown> = {}
      const published = withAnalyticsPolicy(page.blocks ?? [])
      if (published) set.blocks = published
      const draft = page.draft?.blocks ? withAnalyticsPolicy(page.draft.blocks) : null
      if (draft) set['draft.blocks'] = draft
      if (!Object.keys(set).length) return null
      await PageModel.updateOne({ _id: page._id }, { $set: set })
      return { message: 'added', tags: ['pages', 'page:corporate:privacy-policy'] }
    },
  },
  {
    name: 'privacy policy: analytics event wording',
    run: async () => {
      const page = await PageModel.findOne({ site: 'corporate', slug: 'privacy-policy' }).lean<{
        _id: unknown
        blocks?: StoredBlock[]
        draft?: { blocks?: StoredBlock[] } | null
      }>()
      if (!page) return null
      const set: Record<string, unknown> = {}
      const published = withAnalyticsWording(page.blocks ?? [])
      if (published) set.blocks = published
      const draft = page.draft?.blocks ? withAnalyticsWording(page.draft.blocks) : null
      if (draft) set['draft.blocks'] = draft
      if (!Object.keys(set).length) return null
      await PageModel.updateOne({ _id: page._id }, { $set: set })
      return { message: 'updated', tags: ['pages', 'page:corporate:privacy-policy'] }
    },
  },
]
