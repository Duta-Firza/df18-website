import { cn } from '@df18/ui/lib/cn'
import type { ReactNode } from 'react'

const URL_RE = /\bhttps?:\/\/[^\s<>"'`]+/gi
const TRAILING = /[.,;:!?'"»”’]+$/

/** Drop trailing punctuation and unbalanced closing brackets that belong to the sentence, not the URL. */
function trimUrl(raw: string): string {
  let url = raw.replace(TRAILING, '')
  for (const [open, close] of [['(', ')'], ['[', ']'], ['{', '}']] as const) {
    while (url.endsWith(close) && url.split(open).length < url.split(close).length) url = url.slice(0, -1).replace(TRAILING, '')
  }
  return url
}

/** Plain text → React nodes: everything stays escaped; only http(s) URLs become links. */
export function linkify(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(URL_RE)) {
    const start = match.index
    const url = trimUrl(match[0])
    let valid = false
    try {
      valid = ['http:', 'https:'].includes(new URL(url).protocol)
    } catch {
      valid = false
    }
    if (!valid) continue
    if (start > last) out.push(text.slice(last, start))
    out.push(
      <a key={`${start}-${url}`} href={url} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-primary underline underline-offset-2">
        {url}
      </a>,
    )
    last = start + url.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Message body as written by the customer or agent (line breaks kept, nothing interpreted as HTML). */
export function PlainText({ text, className }: { text: string; className?: string }) {
  return <div className={cn('text-sm leading-relaxed break-words whitespace-pre-wrap text-fg', className)}>{linkify(text)}</div>
}
