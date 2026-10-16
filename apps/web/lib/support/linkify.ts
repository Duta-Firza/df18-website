/**
 * Ticket messages are plain text. To make pasted URLs clickable without ever interpreting markup, the
 * text is split into text runs and http(s) links; React escapes both when rendering.
 */
export type TextPart =
  { type: 'text'; value: string } | { type: 'link'; value: string; href: string }

const URL_RE = /\bhttps?:\/\/[^\s<>"'`]+/gi
const TRAILING = /[.,;:!?'"*_~]/
const PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

const count = (s: string, ch: string) => s.split(ch).length - 1

/** Drop sentence punctuation and unbalanced closing brackets from the end of a matched URL. */
function trimUrl(url: string): string {
  let u = url
  for (;;) {
    const last = u.at(-1)
    if (!last) return u
    if (TRAILING.test(last)) {
      u = u.slice(0, -1)
      continue
    }
    const open = PAIRS[last]
    if (open && count(u, last) > count(u, open)) {
      u = u.slice(0, -1)
      continue
    }
    return u
  }
}

/** Normalized href for an http(s) URL with a host, or null. */
export function safeHref(url: string): string | null {
  try {
    const parsed = new URL(url)
    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname)
      return null
    return parsed.href
  } catch {
    return null
  }
}

export function linkify(text: string): TextPart[] {
  const parts: TextPart[] = []
  let last = 0
  for (const match of text.matchAll(URL_RE)) {
    const start = match.index
    const url = trimUrl(match[0])
    const href = safeHref(url)
    if (!href || url.length <= 'https://'.length) continue
    if (start > last) parts.push({ type: 'text', value: text.slice(last, start) })
    parts.push({ type: 'link', value: url, href })
    last = start + url.length
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) })
  return parts
}
