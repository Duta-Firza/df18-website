import { decodeHTML } from 'entities'
import { XMLParser } from 'fast-xml-parser'

export type ParsedItem = {
  guid: string
  title: string
  link: string
  summary: string
  publishedAt: Date
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  // Feed content is data, never markup we render: entities are decoded later on plain text only.
  processEntities: false,
  htmlEntities: false,
})

const asArray = <T>(v: T | T[] | undefined): T[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v]

function textOf(v: unknown): string {
  if (v == null) return ''
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && '#text' in (v as object))
    return String((v as Record<string, unknown>)['#text'])
  return ''
}

/** Reduce feed HTML/CDATA to short plain text: tags removed, entities decoded, whitespace collapsed. */
export function toPlainText(raw: string, max = 400): string {
  let s = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  s = s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
  s = decodeHTML(s.replace(/<[^>]*>/g, ' '))
  s = s.replace(/<[^>]*>/g, ' ') // entity-encoded markup becomes tags after decoding
  s = s.replace(/\s+/g, ' ').trim()
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s
}

function safeLink(raw: string): string | null {
  try {
    const url = new URL(raw.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

function parseDate(raw: string): Date {
  const d = new Date(raw)
  return Number.isNaN(d.getTime()) ? new Date() : d
}

/** Parse RSS 2.0 or Atom into normalized items, newest first. */
export function parseFeed(xml: string, limit = 40): ParsedItem[] {
  const doc = parser.parse(xml) as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
  const items: ParsedItem[] = []
  for (const item of asArray(doc?.rss?.channel?.item)) {
    const link = safeLink(textOf(item.link))
    const title = toPlainText(textOf(item.title), 300)
    if (!link || !title) continue
    items.push({
      guid: textOf(item.guid) || link,
      title,
      link,
      summary: toPlainText(textOf(item.description)),
      publishedAt: parseDate(textOf(item.pubDate) || textOf(item['dc:date'])),
    })
  }
  for (const entry of asArray(doc?.feed?.entry)) {
    const links = asArray(entry.link) as Record<string, string>[]
    const href =
      (links.find((l) => !l['@_rel'] || l['@_rel'] === 'alternate') ?? links[0])?.['@_href'] ?? ''
    const link = safeLink(href)
    const title = toPlainText(textOf(entry.title), 300)
    if (!link || !title) continue
    items.push({
      guid: textOf(entry.id) || link,
      title,
      link,
      summary: toPlainText(textOf(entry.summary) || textOf(entry.content)),
      publishedAt: parseDate(textOf(entry.published) || textOf(entry.updated)),
    })
  }
  return items.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()).slice(0, limit)
}
