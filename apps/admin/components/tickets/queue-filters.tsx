'use client'

import { buttonVariants } from '@df18/ui/components/button'
import { Search } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { FormEvent } from 'react'
import { Checkbox, Input, Select } from '@/components/ui/field'
import { priorityOptions, statusOptions } from './labels'
import { queueQuery, type QueueFilterValues } from './query'

type Option = { value: string; label: string }

/**
 * Queue filter bar. A GET form (works without JavaScript); with JavaScript selects apply at once and
 * the URL stays free of empty parameters.
 */
export function QueueFilters({
  value,
  categories,
  staff,
}: {
  value: QueueFilterValues
  categories: Option[]
  staff: Option[]
}) {
  const router = useRouter()
  const apply = (form: HTMLFormElement) => {
    const f = new FormData(form)
    const qs = queueQuery({
      status: String(f.get('status') ?? ''),
      priority: String(f.get('priority') ?? ''),
      category: String(f.get('category') ?? ''),
      assignee: String(f.get('assignee') ?? ''),
      awaiting: f.get('awaiting') === '1',
      q: String(f.get('q') ?? ''),
      sla: String(f.get('sla') ?? ''),
      sort: String(f.get('sort') ?? ''),
    })
    router.push(qs ? `/tickets?${qs}` : '/tickets')
  }
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    apply(e.currentTarget)
  }
  const onChange = (e: { currentTarget: HTMLElement }) => {
    const form = (e.currentTarget as HTMLInputElement).form
    if (form) apply(form)
  }
  const filtered = Boolean(queueQuery({ ...value, sort: 'activity' }))

  return (
    <form method="get" action="/tickets" role="search" onSubmit={onSubmit} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="relative min-w-60 flex-[2_1_18rem]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <Input
            name="q"
            defaultValue={value.q}
            key={value.q}
            placeholder="Cari #1001, ID pelacakan, subjek, email, nama, perusahaan…"
            aria-label="Cari tiket"
            className="pl-9"
          />
        </div>
        <button type="submit" className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'h-[38px]' })}>
          Cari
        </button>
        {filtered ? (
          <Link href={value.sort !== 'activity' ? `/tickets?sort=${value.sort}` : '/tickets'} className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'h-[38px]' })}>
            Reset
          </Link>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <Select name="status" defaultValue={value.status} key={`status-${value.status}`} onChange={onChange} aria-label="Status" className="sm:w-auto">
          <option value="active">Status: aktif</option>
          <option value="all">Semua status</option>
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Select name="priority" defaultValue={value.priority} key={`priority-${value.priority}`} onChange={onChange} aria-label="Prioritas" className="sm:w-auto">
          <option value="">Semua prioritas</option>
          {priorityOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Select name="category" defaultValue={value.category} key={`category-${value.category}`} onChange={onChange} aria-label="Kategori" className="sm:w-auto sm:max-w-56">
          <option value="">Semua kategori</option>
          {categories.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Select name="assignee" defaultValue={value.assignee} key={`assignee-${value.assignee}`} onChange={onChange} aria-label="Petugas" className="sm:w-auto sm:max-w-56">
          <option value="">Semua petugas</option>
          <option value="me">Milik saya</option>
          <option value="unassigned">Belum ditugaskan</option>
          {staff.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Select name="sla" defaultValue={value.sla} key={`sla-${value.sla}`} onChange={onChange} aria-label="SLA" className="sm:w-auto">
          <option value="">Semua SLA</option>
          <option value="breached">SLA terlewati</option>
          <option value="at_risk">SLA berisiko</option>
        </Select>
        <Select name="sort" defaultValue={value.sort} key={`sort-${value.sort}`} onChange={onChange} aria-label="Urutkan" className="sm:w-auto">
          <option value="activity">Urut: aktivitas terbaru</option>
          <option value="created">Urut: terbaru dibuat</option>
          <option value="priority">Urut: prioritas</option>
          <option value="due">Urut: tenggat SLA terdekat</option>
        </Select>
        <Checkbox name="awaiting" value="1" defaultChecked={value.awaiting} key={`awaiting-${value.awaiting}`} onChange={onChange} label="Menunggu balasan" className="col-span-2 sm:col-span-1 sm:ml-1" />
      </div>
    </form>
  )
}
