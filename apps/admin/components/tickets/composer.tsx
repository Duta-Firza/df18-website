'use client'

import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import type { CannedResponse } from '@df18/ticketing'
// Subpath imports keep zod (the index re-exports the input schemas) out of the client bundle.
import {
  ACCEPT_ATTRIBUTE,
  acceptedTypesText,
  attachmentErrorMessage,
  formatBytes,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS_PER_MESSAGE,
  MAX_ATTACHMENTS_TOTAL_BYTES,
} from '@df18/ticketing/limits'
import { DEFAULT_STATUS_AFTER_STAFF_REPLY, MAX_MESSAGE_LENGTH, staffReplyStatuses, statusLabel, type Locale } from '@df18/ticketing/model'
import { Loader2, Lock, Paperclip, Send, StickyNote, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { Field, Select, Textarea } from '@/components/ui/field'
import { Tabs } from '@/components/ui/tabs'
import { useToast } from '@/components/ui/toast'
import { sendTicketMessageAction } from '@/lib/actions/tickets'

type Mode = 'reply' | 'note'

/** Same limits as the server, checked before uploading so mistakes show at once. */
function checkFiles(files: File[]): string | null {
  if (files.length > MAX_ATTACHMENTS_PER_MESSAGE) return attachmentErrorMessage('too_many', 'id')
  for (const f of files) {
    if (!f.size) return `${f.name}: ${attachmentErrorMessage('empty', 'id')}`
    if (f.size > MAX_ATTACHMENT_BYTES) return `${f.name}: ${attachmentErrorMessage('too_large', 'id')}`
  }
  if (files.reduce((n, f) => n + f.size, 0) > MAX_ATTACHMENTS_TOTAL_BYTES) return attachmentErrorMessage('total_too_large', 'id')
  return null
}

/** Reply / internal note composer with canned responses, attachments and the status after sending. */
export function TicketComposer({ ticketId, locale, canned }: { ticketId: string; locale: Locale; canned: CannedResponse[] }) {
  const [mode, setMode] = useState<Mode>('reply')
  const [body, setBody] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, start] = useTransition()
  const textarea = useRef<HTMLTextAreaElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const toast = useToast()
  const router = useRouter()
  const note = mode === 'note'

  const syncInput = (next: File[]) => {
    setFiles(next)
    if (!fileInput.current) return
    const dt = new DataTransfer()
    next.forEach((f) => dt.items.add(f))
    fileInput.current.files = dt.files
  }

  const insertCanned = (id: string) => {
    const c = canned.find((x) => x.id === id)
    if (!c) return
    const snippet = (locale === 'en' && c.body.en?.trim() ? c.body.en : c.body.id).trim()
    const el = textarea.current
    const start = el?.selectionStart ?? body.length
    const end = el?.selectionEnd ?? body.length
    const before = body.slice(0, start)
    const glue = before && !before.endsWith('\n') ? '\n' : ''
    const next = `${before}${glue}${snippet}${body.slice(end)}`
    setBody(next)
    requestAnimationFrame(() => {
      el?.focus()
      const pos = before.length + glue.length + snippet.length
      el?.setSelectionRange(pos, pos)
    })
  }

  const submit = (form: HTMLFormElement) => {
    const fileError = checkFiles(files)
    if (!body.trim()) return setErrors({ body: 'Pesan wajib diisi.' })
    if (fileError) return setErrors({ files: fileError })
    const data = new FormData(form)
    data.set('mode', mode)
    data.delete('files')
    files.forEach((f) => data.append('files', f))
    start(async () => {
      const res = await sendTicketMessageAction(ticketId, data)
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        return toast(res.error, 'error')
      }
      setErrors({})
      setBody('')
      syncInput([])
      toast(res.message ?? 'Terkirim.')
      router.refresh()
    })
  }

  return (
    <form
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault()
        submit(e.currentTarget)
      }}
      className={cn('flex flex-col gap-4 rounded-2xl border p-4 sm:p-5', note ? 'border-power/50 bg-power/5' : 'border-line bg-surface')}
      aria-label={note ? 'Tulis catatan internal' : 'Tulis balasan'}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs<Mode>
          value={mode}
          onChange={(m) => {
            setMode(m)
            setErrors({})
          }}
          items={[
            { value: 'reply', label: 'Balas pelanggan' },
            { value: 'note', label: 'Catatan internal' },
          ]}
        />
        {canned.length ? (
          <Select aria-label="Sisipkan template balasan" value="" onChange={(e) => insertCanned(e.target.value)} className="h-8 w-auto max-w-full py-1 text-xs">
            <option value="">Sisipkan template…</option>
            {canned.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
        ) : null}
      </div>
      {note ? (
        <p className="flex items-center gap-2 text-xs font-medium text-power">
          <Lock className="size-3.5" aria-hidden /> Catatan internal — tidak terlihat pelanggan dan tidak dikirim lewat email.
        </p>
      ) : (
        <p className="text-xs text-subtle">Pelanggan menerima balasan ini lewat email ({locale === 'en' ? 'English' : 'Bahasa Indonesia'}) dan di portal.</p>
      )}
      <Field error={errors.body} htmlFor="composer-body">
        <Textarea
          ref={textarea}
          id="composer-body"
          name="body"
          rows={7}
          value={body}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              if (formRef.current && !pending) submit(formRef.current)
            }
          }}
          placeholder={note ? 'Catatan untuk tim (mis. temuan, langkah berikutnya)…' : 'Tulis balasan untuk pelanggan…'}
          aria-label={note ? 'Isi catatan internal' : 'Isi balasan'}
          aria-invalid={Boolean(errors.body)}
          className={cn('min-h-36', note && 'border-power/40 focus:border-power')}
        />
      </Field>
      <Field error={errors.files} hint={acceptedTypesText('id')}>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line-strong px-3 py-1.5 text-sm text-muted hover:text-fg focus-within:border-primary">
            <Paperclip className="size-4" aria-hidden /> Lampirkan file
            <input
              ref={fileInput}
              type="file"
              name="files"
              multiple
              accept={ACCEPT_ATTRIBUTE}
              className="sr-only"
              onChange={(e) => {
                const next = [...files, ...Array.from(e.target.files ?? [])]
                syncInput(next)
                setErrors((x) => ({ ...x, files: checkFiles(next) ?? '' }))
              }}
            />
          </label>
          {files.map((f, i) => (
            <span key={`${f.name}-${i}`} className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 py-1 pr-1 pl-2.5 text-xs">
              <span className="max-w-48 truncate">{f.name}</span>
              <span className="text-subtle">{formatBytes(f.size)}</span>
              <button
                type="button"
                aria-label={`Hapus ${f.name}`}
                className="inline-flex size-5 items-center justify-center rounded text-subtle hover:text-danger"
                onClick={() => {
                  const next = files.filter((_, j) => j !== i)
                  syncInput(next)
                  setErrors((x) => ({ ...x, files: checkFiles(next) ?? '' }))
                }}
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </span>
          ))}
        </div>
      </Field>
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">
        {note ? (
          <span className="text-xs text-subtle">Status tiket tidak berubah.</span>
        ) : (
          <Field label="Status setelah dikirim" htmlFor="composer-status" className="min-w-52">
            <Select id="composer-status" name="nextStatus" defaultValue={DEFAULT_STATUS_AFTER_STAFF_REPLY}>
              {staffReplyStatuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s, 'id', 'staff')}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <Button type="submit" disabled={pending} className={cn(note && 'bg-power text-white shadow-none hover:bg-power hover:brightness-110 dark:text-[#1a1203]')}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : note ? <StickyNote aria-hidden /> : <Send aria-hidden />}
          {note ? 'Simpan catatan' : 'Kirim balasan'}
        </Button>
      </div>
    </form>
  )
}
