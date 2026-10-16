'use client'

import type { RichDoc } from '@df18/content'
import { richTextExtensions } from '@df18/content/rich-text'
import { cn } from '@df18/ui/lib/cn'
import { EditorContent, useEditor, useEditorState, type JSONContent } from '@tiptap/react'
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
  Unlink,
} from 'lucide-react'

/**
 * Tiptap editor using the same extensions as the public renderer, so content always round-trips.
 * injectCSS is off (strict CSP); editor styles live in globals.css (.df18-editor).
 */
export function RichTextEditor({ value, onChange, placeholder }: { value: RichDoc; onChange: (doc: RichDoc) => void; placeholder?: string }) {
  const editor = useEditor({
    extensions: richTextExtensions,
    content: value?.content?.length ? (value as JSONContent) : '',
    immediatelyRender: false,
    injectCSS: false,
    editorProps: {
      attributes: { class: 'df18-editor min-h-48 px-4 py-3 focus:outline-none', 'aria-label': placeholder ?? 'Editor teks' },
    },
    onUpdate: ({ editor }) => onChange(editor.getJSON() as RichDoc),
  })
  const selected = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            strike: e.isActive('strike'),
            code: e.isActive('codeBlock'),
            h2: e.isActive('heading', { level: 2 }),
            h3: e.isActive('heading', { level: 3 }),
            bullet: e.isActive('bulletList'),
            ordered: e.isActive('orderedList'),
            quote: e.isActive('blockquote'),
            link: e.isActive('link'),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
          }
        : null,
  })
  // With immediatelyRender: false the selector can lag one render behind the editor; never block on it.
  const state = selected ?? {
    bold: false,
    italic: false,
    strike: false,
    code: false,
    h2: false,
    h3: false,
    bullet: false,
    ordered: false,
    quote: false,
    link: false,
    canUndo: false,
    canRedo: false,
  }

  if (!editor) return <div className="min-h-48 rounded-lg border border-line-strong bg-surface" />

  const setLink = () => {
    const previous = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('URL tautan (https://…, mailto:, tel:, atau path internal seperti /contact)', previous ?? '')
    if (url === null) return
    if (!url) return editor.chain().focus().extendMarkRange('link').unsetLink().run()
    if (!/^(https?:|mailto:|tel:|\/|#)/i.test(url)) return window.alert('Tautan harus diawali https://, mailto:, tel:, / atau #')
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  const tools: { icon: typeof Bold; label: string; active?: boolean; disabled?: boolean; run: () => void }[] = [
    { icon: Heading2, label: 'Judul 2', active: state.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { icon: Heading3, label: 'Judul 3', active: state.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { icon: Bold, label: 'Tebal', active: state.bold, run: () => editor.chain().focus().toggleBold().run() },
    { icon: Italic, label: 'Miring', active: state.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { icon: Strikethrough, label: 'Coret', active: state.strike, run: () => editor.chain().focus().toggleStrike().run() },
    { icon: Link2, label: 'Tautan', active: state.link, run: setLink },
    { icon: Unlink, label: 'Hapus tautan', disabled: !state.link, run: () => editor.chain().focus().unsetLink().run() },
    { icon: List, label: 'Daftar poin', active: state.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { icon: ListOrdered, label: 'Daftar bernomor', active: state.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { icon: Quote, label: 'Kutipan', active: state.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { icon: Code2, label: 'Blok kode', active: state.code, run: () => editor.chain().focus().toggleCodeBlock().run() },
    { icon: Minus, label: 'Garis pemisah', run: () => editor.chain().focus().setHorizontalRule().run() },
    { icon: Undo2, label: 'Urungkan', disabled: !state.canUndo, run: () => editor.chain().focus().undo().run() },
    { icon: Redo2, label: 'Ulangi', disabled: !state.canRedo, run: () => editor.chain().focus().redo().run() },
  ]

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface focus-within:border-primary">
      <div role="toolbar" aria-label="Format teks" className="flex flex-wrap gap-0.5 border-b border-line bg-surface-2/60 p-1">
        {tools.map(({ icon: Icon, label, active, disabled, run }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            disabled={disabled}
            // Keep focus (and the selection) in the editor so typing continues right after a toolbar click.
            onMouseDown={(e) => e.preventDefault()}
            onClick={run}
            className={cn('inline-flex size-8 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-fg disabled:opacity-40', active && 'bg-primary/15 text-primary')}
          >
            <Icon className="size-4" aria-hidden />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
