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
