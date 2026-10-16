'use client'

import { Button } from '@df18/ui/components/button'
// Subpath imports keep zod (the index re-exports the input schemas) out of the client bundle.
import {
  ACCEPT_ATTRIBUTE,
  acceptedTypesText,
  attachmentErrorMessage,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS_PER_MESSAGE,
  MAX_ATTACHMENTS_TOTAL_BYTES,
} from '@df18/ticketing/limits'
import { MAX_MESSAGE_LENGTH, MAX_SUBJECT_LENGTH, type TicketPriority } from '@df18/ticketing/model'
import { Loader2, Send } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Card, CardHeader } from '@/components/ui/card'
import { Field, Input, Select, Textarea } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { createTicketAction } from '@/lib/actions/tickets'
import { priorityOptions } from './labels'

type CategoryOption = { value: string; label: string; defaultPriority: TicketPriority }

function checkFiles(files: File[]): string | null {
  if (files.length > MAX_ATTACHMENTS_PER_MESSAGE) return attachmentErrorMessage('too_many', 'id')
  for (const f of files) if (f.size > MAX_ATTACHMENT_BYTES) return `${f.name}: ${attachmentErrorMessage('too_large', 'id')}`
  if (files.reduce((n, f) => n + f.size, 0) > MAX_ATTACHMENTS_TOTAL_BYTES) return attachmentErrorMessage('total_too_large', 'id')
  return null
}

/** Staff opens a ticket on a customer's behalf (channel "staff"; restricted categories allowed). */
export function NewTicketForm({ categories }: { categories: CategoryOption[] }) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [priority, setPriority] = useState<TicketPriority>(categories[0]?.defaultPriority ?? 'medium')
  const [priorityTouched, setPriorityTouched] = useState(false)
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  const err = (k: string) => errors[k]

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const files = data.getAll('files').filter((f): f is File => f instanceof File && Boolean(f.name || f.size))
        const fileError = checkFiles(files)
        if (fileError) return setErrors({ files: fileError })
        start(async () => {
          const res = await createTicketAction(data)
          if (!res.ok) {
            setErrors(res.fieldErrors ?? {})
            return toast(res.error, 'error')
          }
          toast(res.message ?? 'Tiket dibuat.')
          router.push(`/tickets/${res.data.id}`)
        })
      }}
    >
      <Card>
        <CardHeader title="Pemohon" description="Pelanggan menerima email konfirmasi berisi ID pelacakan dan tautan ke tiket." />
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <Field label="Nama" htmlFor="nt-name" error={err('name')} required>
            <Input id="nt-name" name="name" required minLength={2} maxLength={120} autoComplete="off" aria-invalid={Boolean(err('name'))} />
          </Field>
          <Field label="Email" htmlFor="nt-email" error={err('email')} required>
            <Input id="nt-email" name="email" type="email" required maxLength={254} autoComplete="off" aria-invalid={Boolean(err('email'))} />
          </Field>
          <Field label="Perusahaan" htmlFor="nt-company" error={err('company')}>
            <Input id="nt-company" name="company" maxLength={160} autoComplete="off" />
          </Field>
          <Field label="Telepon" htmlFor="nt-phone" error={err('phone')}>
            <Input id="nt-phone" name="phone" type="tel" maxLength={40} autoComplete="off" />
          </Field>
          <Field label="Bahasa email" htmlFor="nt-locale" hint="Bahasa untuk email dan tautan portal pelanggan.">
            <Select id="nt-locale" name="locale" defaultValue="id">
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </Select>
          </Field>
        </div>
      </Card>
      <Card>
        <CardHeader title="Tiket" />
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <Field label="Kategori" htmlFor="nt-category" error={err('categoryId')} required>
            <Select
              id="nt-category"
              name="categoryId"
              required
              defaultValue={categories[0]?.value}
              onChange={(e) => {
                const c = categories.find((x) => x.value === e.target.value)
                if (c && !priorityTouched) setPriority(c.defaultPriority)
              }}
            >
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Prioritas" htmlFor="nt-priority" error={err('priority')} hint="Mengikuti prioritas bawaan kategori sampai diubah.">
            <Select
              id="nt-priority"
              name="priority"
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value as TicketPriority)
                setPriorityTouched(true)
              }}
            >
              {priorityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Subjek" htmlFor="nt-subject" error={err('subject')} required className="sm:col-span-2">
            <Input id="nt-subject" name="subject" required minLength={5} maxLength={MAX_SUBJECT_LENGTH} aria-invalid={Boolean(err('subject'))} />
          </Field>
          <Field label="Pesan" htmlFor="nt-body" error={err('body')} required hint="Ditampilkan ke pelanggan sebagai pesan pertama dari staf." className="sm:col-span-2">
            <Textarea id="nt-body" name="body" required minLength={10} maxLength={MAX_MESSAGE_LENGTH} rows={8} aria-invalid={Boolean(err('body'))} />
          </Field>
          <Field label="Lampiran" htmlFor="nt-files" error={err('files')} hint={acceptedTypesText('id')} className="sm:col-span-2">
            <Input id="nt-files" name="files" type="file" multiple accept={ACCEPT_ATTRIBUTE} className="file:mr-3 file:rounded-md file:border-0 file:bg-surface-2 file:px-3 file:py-1 file:text-sm file:text-fg" />
          </Field>
        </div>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => router.push('/tickets')}>
          Batal
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />} Buat tiket
        </Button>
      </div>
    </form>
  )
}
