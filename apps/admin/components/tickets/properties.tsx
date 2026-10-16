'use client'

import { Button } from '@df18/ui/components/button'
import type { TicketPriority, TicketStatus } from '@df18/ticketing'
import { Loader2, Save, UserCheck } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Card } from '@/components/ui/card'
import { Field, Select } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { updateTicketAction } from '@/lib/actions/tickets'
import { priorityOptions, statusOptions } from './labels'

type Option = { value: string; label: string }
type Values = { status: TicketStatus; priority: TicketPriority; categoryId: string; assigneeId: string }

/**
 * Ticket properties. Category options are limited to the caller's scope; assignee options come from
 * the staff who handle the ticket's category (agents without ticket:assign only see themselves).
 */
export function TicketProperties({
  ticketId,
  initial,
  categories,
  assignees,
  meId,
  canWrite,
}: {
  ticketId: string
  initial: Values
  categories: Option[]
  assignees: Option[]
  meId: string
  canWrite: boolean
}) {
  const [value, setValue] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  const changed = (Object.keys(initial) as (keyof Values)[]).filter((k) => value[k] !== initial[k])

  const save = (patch: Partial<Values>) =>
    start(async () => {
      const body: Record<string, unknown> = { ...patch }
      if ('assigneeId' in patch) body.assigneeId = patch.assigneeId || null
      const res = await updateTicketAction(ticketId, body)
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        return toast(res.error, 'error')
      }
      setErrors({})
      toast(res.message ?? 'Tiket diperbarui.')
      router.refresh()
    })

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value
    setValue((v) => ({ ...v, [k]: next }))
  }

  return (
    <Card className="p-5">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          save(Object.fromEntries(changed.map((k) => [k, value[k]])))
        }}
      >
        <fieldset disabled={!canWrite || pending} className="contents">
          <Field label="Status" htmlFor="prop-status" error={errors.status}>
            <Select id="prop-status" value={value.status} onChange={set('status')}>
              {statusOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Prioritas" htmlFor="prop-priority" error={errors.priority}>
            <Select id="prop-priority" value={value.priority} onChange={set('priority')}>
              {priorityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Kategori" htmlFor="prop-category" error={errors.categoryId}>
            <Select id="prop-category" value={value.categoryId} onChange={set('categoryId')}>
              {categories.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Petugas" htmlFor="prop-assignee" error={errors.assigneeId}>
            <Select id="prop-assignee" value={value.assigneeId} onChange={set('assigneeId')}>
              {assignees.map((o) => (
                <option key={o.value || 'none'} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          {canWrite ? (
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" disabled={!changed.length || pending} className="flex-1">
                {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />} Simpan
              </Button>
              {initial.assigneeId !== meId ? (
                <Button type="button" variant="secondary" size="sm" onClick={() => save({ assigneeId: meId })} disabled={pending} className="flex-1">
                  <UserCheck aria-hidden /> Ambil alih
                </Button>
              ) : null}
            </div>
          ) : null}
          {changed.length ? (
            <p className="text-xs text-power" aria-live="polite">
              Belum disimpan: {changed.map((k) => ({ status: 'status', priority: 'prioritas', categoryId: 'kategori', assigneeId: 'petugas' })[k]).join(', ')}
            </p>
          ) : null}
        </fieldset>
      </form>
    </Card>
  )
}
