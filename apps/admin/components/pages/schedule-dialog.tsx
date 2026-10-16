'use client'

import { Button } from '@df18/ui/components/button'
import { CalendarClock, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/field'
import { formatDateTime } from '@/lib/format'

/** `Date` → value for `<input type="datetime-local">` in the browser's time zone. */
export const toLocalInput = (d: Date) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)

/** Default suggestion: the current schedule, or tomorrow 08:00. */
export function defaultScheduleValue(current?: string | null): string {
  if (current) return toLocalInput(new Date(current))
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(8, 0, 0, 0)
  return toLocalInput(d)
}

/** Pick a future publish time; shows the current schedule with a cancel button. */
export function ScheduleDialog({
  open,
  onClose,
  initial,
  current,
  pending,
  note,
  onSchedule,
  onCancelSchedule,
}: {
  open: boolean
  onClose: () => void
  /** Initial datetime-local value. */
  initial: string
  current?: string | null
  pending: boolean
  note?: string
  onSchedule: (iso: string) => void
  onCancelSchedule?: () => void
}) {
  return (
    <Dialog open={open} onClose={onClose} title="Jadwalkan penerbitan">
      {open ? (
        <ScheduleForm
          initial={initial}
          current={current}
          pending={pending}
          note={note}
          onSchedule={onSchedule}
          onCancelSchedule={onCancelSchedule}
          onClose={onClose}
        />
      ) : null}
    </Dialog>
  )
}

function ScheduleForm({
  initial,
  current,
  pending,
  note,
  onSchedule,
  onCancelSchedule,
  onClose,
}: {
  initial: string
  current?: string | null
  pending: boolean
  note?: string
  onSchedule: (iso: string) => void
  onCancelSchedule?: () => void
  onClose: () => void
}) {
  const [value, setValue] = useState(initial)
  const [error, setError] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const at = new Date(value)
    if (!value || Number.isNaN(at.getTime())) return setError('Pilih tanggal dan jam.')
    if (at.getTime() <= Date.now()) return setError('Waktu terbit harus di masa depan.')
    setError('')
    onSchedule(at.toISOString())
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {current ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm">
          <span className="inline-flex items-center gap-2">
            <CalendarClock className="size-4 text-primary" aria-hidden />
            Terjadwal terbit {formatDateTime(current)} WIB
          </span>
          {onCancelSchedule ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancelSchedule}
              disabled={pending}
              className="text-danger"
            >
              Batalkan jadwal
            </Button>
          ) : null}
        </div>
      ) : null}
      <Field
        label="Terbitkan pada"
        htmlFor="schedule-at"
        error={error}
        hint={note ?? 'Waktu sesuai zona waktu perangkat Anda.'}
      >
        <Input
          id="schedule-at"
          type="datetime-local"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
          aria-invalid={Boolean(error)}
        />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Tutup
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <CalendarClock aria-hidden />
          )}
          {current ? 'Ubah jadwal' : 'Jadwalkan'}
        </Button>
      </div>
    </form>
  )
}
