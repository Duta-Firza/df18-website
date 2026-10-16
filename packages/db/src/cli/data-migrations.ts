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
]
