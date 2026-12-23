import type { RichDoc } from '@df18/content'
import { Fragment, type ReactNode } from 'react'
import { PGP_KEY_EVENT } from '@/lib/analytics'

type Mark = { type: string; attrs?: Record<string, unknown> }
type Node = {
  type: string
  attrs?: Record<string, unknown>
  content?: Node[]
  text?: string
  marks?: Mark[]
}

export type TocEntry = { id: string; text: string; level: number }

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80)
}

const textOf = (node: Node): string => node.text ?? (node.content ?? []).map(textOf).join('')

/** Headings (h2/h3) for a table of contents, with the same ids the renderer assigns. */
export function tableOfContents(doc: RichDoc): TocEntry[] {
  const seen = new Map<string, number>()
  return ((doc.content ?? []) as Node[])
    .filter((n) => n.type === 'heading' && Number(n.attrs?.level) <= 3)
    .map((n) => {
      const text = textOf(n)
      return { id: uniqueId(slugify(text), seen), text, level: Number(n.attrs?.level) }
    })
}

function uniqueId(base: string, seen: Map<string, number>) {
  const n = seen.get(base) ?? 0
  seen.set(base, n + 1)
  return n ? `${base}-${n}` : base || 'section'
}

/** Only these URL forms are rendered as links; anything else (e.g. `javascript:`) becomes plain text. */
function safeHref(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const href = raw.trim()
  if (href.startsWith('/') || href.startsWith('#')) return href
  return /^(https?:|mailto:|tel:)/i.test(href) ? href : null
}

/**
 * Render stored Tiptap JSON as React (no client JS, no HTML strings). Unknown nodes are skipped.
 * `resolveLink` maps internal paths to locale/host-aware URLs.
 */
export function RichText({
  doc,
  resolveLink,
}: {
  doc: RichDoc
  resolveLink: (path: string) => string
}) {
  const seen = new Map<string, number>()

  const renderMarks = (text: string, marks: Mark[] = [], key: number): ReactNode =>
    marks.reduce<ReactNode>(
      (child, mark) => {
        switch (mark.type) {
          case 'bold':
            return <strong>{child}</strong>
          case 'italic':
            return <em>{child}</em>
          case 'strike':
            return <s>{child}</s>
          case 'code':
            return <code>{child}</code>
          case 'link': {
            const href = safeHref(mark.attrs?.href)
            if (!href) return child
            const external = /^https?:/i.test(href)
            return (
              <a
                href={href.startsWith('/') ? resolveLink(href) : href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...(/\/pgp-key\.asc$/i.test(href) ? { 'data-analytics': PGP_KEY_EVENT } : {})}
              >
                {child}
              </a>
            )
          }
          default:
            return child
        }
      },
      <Fragment key={key}>{text}</Fragment>,
    )

  const render = (nodes: Node[] = []): ReactNode[] =>
    nodes.map((node, i) => {
      switch (node.type) {
        case 'text':
          return <Fragment key={i}>{renderMarks(node.text ?? '', node.marks, i)}</Fragment>
        case 'paragraph':
          return <p key={i}>{render(node.content)}</p>
        case 'heading': {
          const level = Math.min(Math.max(Number(node.attrs?.level) || 2, 2), 4)
          const id = level <= 3 ? uniqueId(slugify(textOf(node)), seen) : undefined
          const Tag = `h${level}` as 'h2' | 'h3' | 'h4'
          return (
            <Tag key={i} id={id}>
              {render(node.content)}
            </Tag>
          )
        }
        case 'bulletList':
          return <ul key={i}>{render(node.content)}</ul>
        case 'orderedList':
          return (
            <ol key={i} start={Number(node.attrs?.start) || undefined}>
              {render(node.content)}
            </ol>
          )
        case 'listItem':
          return <li key={i}>{render(node.content)}</li>
        case 'blockquote':
          return <blockquote key={i}>{render(node.content)}</blockquote>
        case 'codeBlock':
          return (
            <pre key={i}>
              <code>{textOf(node)}</code>
            </pre>
          )
        case 'hardBreak':
          return <br key={i} />
        case 'horizontalRule':
          return <hr key={i} />
        default:
          return null
      }
    })

  return <>{render((doc.content ?? []) as Node[])}</>
}
