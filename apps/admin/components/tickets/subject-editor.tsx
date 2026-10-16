'use client'

import { Button } from '@df18/ui/components/button'
import { MAX_SUBJECT_LENGTH } from '@df18/ticketing/model'
import { Loader2, Pencil } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Input } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { updateTicketAction } from '@/lib/actions/tickets'

/** Ticket subject as the page title; editable inline with ticket:write. */
export function SubjectEditor({ ticketId, subject, editable }: { ticketId: string; subject: string; editable: boolean }) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()

  if (!editing)
    return (
      <div className="flex items-start gap-2">
        <h1 className="text-2xl font-semibold break-words text-fg">{subject}</h1>
        {editable ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="Ubah subjek"
            title="Ubah subjek"
            className="mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg"
          >
            <Pencil className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>
    )

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        const next = String(new FormData(e.currentTarget).get('subject') ?? '').trim()
        if (next === subject) return setEditing(false)
        start(async () => {
          const res = await updateTicketAction(ticketId, { subject: next })
          if (!res.ok) {
            setError(res.fieldErrors?.subject ?? res.error)
            return
          }
          setError(undefined)
          setEditing(false)
          toast('Subjek diperbarui.')
          router.refresh()
        })
      }}
    >
      <h1 className="sr-only">{subject}</h1>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          name="subject"
          defaultValue={subject}
          aria-label="Subjek tiket"
          aria-invalid={Boolean(error)}
          minLength={3}
          maxLength={MAX_SUBJECT_LENGTH}
          required
          autoFocus
          className="min-w-0 flex-1 text-lg font-semibold sm:min-w-96"
          onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
        />
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : null} Simpan
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
          Batal
        </Button>
      </div>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </form>
  )
}
