import { generateJSON } from '@tiptap/html/server'
import { richTextExtensions } from '../rich-text'
import type { Localized, RichDoc } from '../types'

/** Convert an HTML string to a Tiptap document using the shared extensions. */
export function toDoc(markup: string): RichDoc {
  return generateJSON(markup.trim(), richTextExtensions) as RichDoc
}

/** Localized rich text for seed data: author in HTML, store as Tiptap JSON. */
export function html(id: string, en?: string): Localized<RichDoc> {
  return en ? { id: toDoc(id), en: toDoc(en) } : { id: toDoc(id) }
}
