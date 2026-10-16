import { z } from 'zod'
import { MAX_MESSAGE_LENGTH, MAX_SUBJECT_LENGTH, ticketPriorities } from './model'

/** Input schemas shared by the admin forms and the service (client-safe). */

const objectId = z.string().regex(/^[a-f0-9]{24}$/)

export const categoryInputSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Huruf kecil, angka, dan tanda hubung'),
  name: z.object({ id: z.string().trim().min(2).max(80), en: z.string().trim().max(80).optional() }),
  description: z
    .object({ id: z.string().trim().max(300).optional(), en: z.string().trim().max(300).optional() })
    .optional(),
  visibility: z.enum(['public', 'restricted']).default('public'),
  calendar: z.enum(['business', '24x7']).default('business'),
  defaultPriority: z.enum(ticketPriorities).default('medium'),
  agentIds: z.array(z.string().min(1)).default([]),
  /** Assign new tickets to the category's agents in turn. */
  autoAssign: z.boolean().default(false),
  /** Extra addresses notified about new tickets (e.g. sirt@ for CSIRT reports). */
  notifyEmails: z.array(z.email()).max(10).default([]),
  active: z.boolean().default(true),
  order: z.number().int().default(0),
})
export type CategoryInput = z.infer<typeof categoryInputSchema>

export const cannedInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  body: z.object({
    id: z.string().trim().min(2).max(MAX_MESSAGE_LENGTH),
    en: z.string().trim().max(MAX_MESSAGE_LENGTH).optional(),
  }),
  categoryIds: z.array(objectId).default([]),
  active: z.boolean().default(true),
  order: z.number().int().default(0),
})
export type CannedInput = z.infer<typeof cannedInputSchema>

export const viewInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  query: z.string().max(500).default(''),
  shared: z.boolean().default(false),
})
export type ViewInput = z.infer<typeof viewInputSchema>

/** Common fields for a new ticket (portal, guest and staff forms add their own fields). */
export const ticketTextSchema = z.object({
  subject: z.string().trim().min(5).max(MAX_SUBJECT_LENGTH),
  body: z.string().trim().min(10).max(MAX_MESSAGE_LENGTH),
})

export const messageBodySchema = z.string().trim().min(1).max(MAX_MESSAGE_LENGTH)

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Format JJ:MM')
const minutes = z.number().int().min(1).max(60 * 24 * 365)
const target = z.object({ firstResponse: minutes, resolution: minutes })

/** Support operations settings (Admin → Support → Pengaturan SLA). */
export const supportSettingsSchema = z
  .object({
    businessHours: z.object({
      /** ISO weekdays 1 (Senin) … 7 (Minggu). */
      days: z.array(z.number().int().min(1).max(7)).min(1),
      start: hhmm,
      end: hhmm,
    }),
    holidays: z
      .array(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format YYYY-MM-DD'), name: z.string().trim().min(1).max(120) }))
      .max(500)
      .default([]),
    /** Minutes, counted in working time (or wall-clock time for 24x7 categories / critical). */
    targets: z.object({ critical: target, high: target, medium: target, low: target }),
    criticalAlwaysOn: z.boolean().default(true),
    warnPercent: z.number().int().min(50).max(95).default(75),
    /** Supervisors who also receive breach alerts. */
    escalationEmails: z.array(z.email()).max(20).default([]),
    csatEnabled: z.boolean().default(true),
  })
  .superRefine((v, ctx) => {
    if (v.businessHours.end <= v.businessHours.start)
      ctx.addIssue({ code: 'custom', path: ['businessHours', 'end'], message: 'Jam selesai harus setelah jam mulai' })
    for (const p of ['critical', 'high', 'medium', 'low'] as const)
      if (v.targets[p].resolution < v.targets[p].firstResponse)
        ctx.addIssue({ code: 'custom', path: ['targets', p, 'resolution'], message: 'Target penyelesaian tidak boleh lebih cepat dari respons pertama' })
  })
export type SupportSettings = z.output<typeof supportSettingsSchema>

/** Customer satisfaction rating after a ticket is resolved. */
export const csatInputSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
})
