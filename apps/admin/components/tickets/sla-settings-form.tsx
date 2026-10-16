'use client'

import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import type { SupportSettings } from '@df18/ticketing'
// Subpath imports keep zod (the index re-exports the input schemas) out of the client bundle.
import { priorityLabel, ticketPriorities, type TicketPriority } from '@df18/ticketing/model'
import { DEFAULT_CALENDAR, describeTarget, type BusinessCalendar } from '@df18/ticketing/sla'
import { Info, Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Card, CardHeader, Pill } from '@/components/ui/card'
import { Checkbox, Field, Input, Select } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { saveSupportSettingsAction } from '@/lib/actions/tickets'
import { EmailList } from './email-list'
import { priorityTone } from './labels'

const dayNames = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const

type Unit = 'min' | 'hour' | 'day'
type Amount = { amount: string; unit: Unit }
type Clock = 'firstResponse' | 'resolution'
type Holiday = { key: string; date: string; name: string }

type Value = {
  days: number[]
  start: string
  end: string
  holidays: Holiday[]
  targets: Record<TicketPriority, Record<Clock, Amount>>
  criticalAlwaysOn: boolean
  warnPercent: string
  escalationEmails: string[]
  csatEnabled: boolean
}

const unitLabel: Record<Unit, string> = { min: 'menit', hour: 'jam', day: 'hari kerja' }

const hhmmMinutes = (v: string) => {
  const m = /^(\d{2}):(\d{2})$/.exec(v)
  return m ? Number(m[1]) * 60 + Number(m[2]) : null
}

/** Length of one working day in minutes (falls back to the default 9 h while the hours are invalid). */
function dayLength(start: string, end: string) {
  const a = hhmmMinutes(start)
  const b = hhmmMinutes(end)
  return a !== null && b !== null && b > a ? b - a : DEFAULT_CALENDAR.endMinute - DEFAULT_CALENDAR.startMinute
}

const factor = (unit: Unit, day: number) => (unit === 'day' ? day : unit === 'hour' ? 60 : 1)

function toAmount(minutes: number, day: number, allowDays: boolean): Amount {
  if (allowDays && minutes >= day && minutes % day === 0) return { amount: String(minutes / day), unit: 'day' }
  if (minutes % 60 === 0) return { amount: String(minutes / 60), unit: 'hour' }
  return { amount: String(minutes), unit: 'min' }
}

/** Minutes for the schema; NaN (sent as null) when the amount is not a number, so the server flags it. */
function toMinutes(a: Amount, day: number) {
  const n = Number(a.amount.replace(',', '.'))
  return a.amount.trim() === '' || !Number.isFinite(n) ? Number.NaN : Math.round(n * factor(a.unit, day))
}

const isAlwaysOn = (p: TicketPriority, criticalAlwaysOn: boolean) => p === 'critical' && criticalAlwaysOn

let nextKey = 0
const holidayKey = () => `h${++nextKey}`

function toValue(s: SupportSettings): Value {
  const day = dayLength(s.businessHours.start, s.businessHours.end)
  return {
    days: [...s.businessHours.days].sort(),
    start: s.businessHours.start,
    end: s.businessHours.end,
    holidays: [...s.holidays].sort((a, b) => a.date.localeCompare(b.date)).map((h) => ({ key: holidayKey(), ...h })),
    targets: Object.fromEntries(
      ticketPriorities.map((p) => {
        const days = !isAlwaysOn(p, s.criticalAlwaysOn)
        return [p, { firstResponse: toAmount(s.targets[p].firstResponse, day, days), resolution: toAmount(s.targets[p].resolution, day, days) }]
      }),
    ) as Value['targets'],
    criticalAlwaysOn: s.criticalAlwaysOn,
    warnPercent: String(s.warnPercent),
    escalationEmails: s.escalationEmails,
    csatEnabled: s.csatEnabled,
  }
}

function toInput(v: Value) {
  const day = dayLength(v.start, v.end)
  return {
    businessHours: { days: v.days, start: v.start, end: v.end },
    holidays: v.holidays.map(({ date, name }) => ({ date, name })),
    targets: Object.fromEntries(
      ticketPriorities.map((p) => [p, { firstResponse: toMinutes(v.targets[p].firstResponse, day), resolution: toMinutes(v.targets[p].resolution, day) }]),
    ),
    criticalAlwaysOn: v.criticalAlwaysOn,
    warnPercent: v.warnPercent.trim() === '' ? Number.NaN : Number(v.warnPercent),
    escalationEmails: v.escalationEmails,
    csatEnabled: v.csatEnabled,
  }
}

const year = (date: string) => date.slice(0, 4)

export function SlaSettingsForm({ initial }: { initial: SupportSettings }) {
  const [value, setValue] = useState(() => toValue(initial))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()

  const update = (fn: (v: Value) => Value) => {
    setValue(fn)
    setDirty(true)
  }
  const set = <K extends keyof Value>(k: K, v: Value[K]) => update((x) => ({ ...x, [k]: v }))
  const day = dayLength(value.start, value.end)
  // describeTarget only needs the day length.
  const calendar: BusinessCalendar = { ...DEFAULT_CALENDAR, startMinute: 0, endMinute: day }

  const setTarget = (p: TicketPriority, clock: Clock, patch: Partial<Amount>) =>
    update((v) => ({ ...v, targets: { ...v.targets, [p]: { ...v.targets[p], [clock]: { ...v.targets[p][clock], ...patch } } } }))

  /** Critical runs 24/7 when the toggle is on, where "hari kerja" makes no sense: show it in hours. */
  const setAlwaysOn = (on: boolean) =>
    update((v) => {
      const critical = { ...v.targets.critical }
      if (on)
        for (const c of ['firstResponse', 'resolution'] as const)
          if (critical[c].unit === 'day') critical[c] = toAmount(toMinutes(critical[c], day), day, false)
      return { ...v, criticalAlwaysOn: on, targets: { ...v.targets, critical } }
    })

  const setHoliday = (key: string, patch: Partial<Holiday>) => set('holidays', value.holidays.map((h) => (h.key === key ? { ...h, ...patch } : h)))

  const save = () =>
    start(async () => {
      // Drop untouched rows first so error indexes match what is on screen.
      const cleaned: Value = {
        ...value,
        holidays: value.holidays.filter((h) => h.date || h.name.trim()),
        escalationEmails: value.escalationEmails.map((e) => e.trim()).filter(Boolean),
      }
      setValue(cleaned)
      const res = await saveSupportSettingsAction(toInput(cleaned))
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        return toast(res.error, 'error')
      }
      setErrors({})
      setDirty(false)
      toast(res.message ?? 'Pengaturan SLA disimpan.')
      router.refresh()
    })

  const holidayYears = value.holidays.map((h) => year(h.date))

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <Card>
        <CardHeader title="Jam kerja" description="Dasar perhitungan SLA kategori berkalender jam kerja. Semua waktu dalam WIB (UTC+7)." />
        <div className="flex flex-col gap-5 p-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-fg">Hari kerja</legend>
            <div className="flex flex-wrap gap-2">
              {dayNames.map((name, i) => {
                const d = i + 1
                const on = value.days.includes(d)
                return (
                  <label
                    key={name}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm',
                      on ? 'border-primary/60 bg-primary/10 text-fg' : 'border-line text-muted hover:border-line-strong',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="size-4 accent-[var(--primary)]"
                      checked={on}
                      onChange={(e) => set('days', e.target.checked ? [...value.days, d].sort() : value.days.filter((x) => x !== d))}
                    />
                    {name}
                  </label>
                )
              })}
            </div>
            {errors['businessHours.days'] ? <p className="text-xs text-danger">{errors['businessHours.days']}</p> : null}
          </fieldset>
          <div className="grid grid-cols-2 gap-4 sm:max-w-md">
            <Field label="Mulai" htmlFor="bh-start" error={errors['businessHours.start']}>
              <Input id="bh-start" type="time" step={60} value={value.start} onChange={(e) => set('start', e.target.value)} aria-invalid={Boolean(errors['businessHours.start'])} />
            </Field>
            <Field label="Selesai" htmlFor="bh-end" error={errors['businessHours.end']}>
              <Input id="bh-end" type="time" step={60} value={value.end} onChange={(e) => set('end', e.target.value)} aria-invalid={Boolean(errors['businessHours.end'])} />
            </Field>
          </div>
          <p className="text-xs text-subtle">
            1 hari kerja = {describeTarget(day, '24x7')} ({value.start || '—'}–{value.end || '—'} WIB).
          </p>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Hari libur"
          description="Tanggal tanpa jam kerja: jam SLA berkalender jam kerja tidak berjalan pada tanggal ini. Diurutkan otomatis saat disimpan."
        />
        <div className="flex flex-col gap-4 p-5">
          <p className="flex items-start gap-2 rounded-lg border border-power/40 bg-power/10 px-3 py-2 text-xs text-fg">
            <Info className="mt-0.5 size-3.5 shrink-0 text-power" aria-hidden />
            <span>
              Hanya libur nasional bertanggal tetap yang sudah terisi (Tahun Baru, Hari Buruh, Hari Lahir Pancasila, HUT RI, Natal). Libur yang tanggalnya bergeser (Imlek, Nyepi,
              Idulfitri, Iduladha, Waisak, Kenaikan, Maulid, dll.) dan cuti bersama harus dimasukkan setiap tahun sesuai SKB Tiga Menteri.
            </span>
          </p>
          {value.holidays.length ? (
            <ul className="flex flex-col gap-2" aria-label="Daftar hari libur">
              {value.holidays.map((h, i) => {
                const dateError = errors[`holidays.${i}.date`]
                const nameError = errors[`holidays.${i}.name`]
                const firstOfYear = h.date && holidayYears.indexOf(year(h.date)) === i
                return (
                  <li key={h.key} className="flex flex-col gap-1">
                    {firstOfYear ? <span className={cn('font-mono text-[11px] tracking-wider text-subtle', i > 0 && 'mt-2')}>{year(h.date)}</span> : null}
                    <div className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto] items-center gap-2">
                      <Input
                        type="date"
                        value={h.date}
                        onChange={(e) => setHoliday(h.key, { date: e.target.value })}
                        aria-label={`Tanggal libur ${i + 1}`}
                        aria-invalid={Boolean(dateError)}
                      />
                      <Input
                        value={h.name}
                        onChange={(e) => setHoliday(h.key, { name: e.target.value })}
                        placeholder="Nama hari libur"
                        aria-label={`Nama libur ${i + 1}`}
                        aria-invalid={Boolean(nameError)}
                        maxLength={120}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9"
                        aria-label={`Hapus ${h.name || `hari libur ${i + 1}`}`}
                        onClick={() => set('holidays', value.holidays.filter((x) => x.key !== h.key))}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    </div>
                    {dateError || nameError ? <p className="text-xs text-danger">{[dateError, nameError].filter(Boolean).join(' · ')}</p> : null}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted">Belum ada hari libur.</p>
          )}
          {errors.holidays ? <p className="text-xs text-danger">{errors.holidays}</p> : null}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="self-start"
            onClick={() => set('holidays', [...value.holidays, { key: holidayKey(), date: '', name: '' }])}
            disabled={value.holidays.length >= 500}
          >
            <Plus aria-hidden /> Tambah hari libur
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Target SLA"
          description="Per prioritas: respons pertama (balasan publik pertama staf) dan penyelesaian. Dihitung dalam jam kerja; untuk kategori 24×7 dihitung jam penuh."
        />
        <div className="flex flex-col gap-4 p-5">
          <p className="flex items-start gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs text-muted">
            <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
            <span>
              Target baru berlaku untuk tiket baru dan tiket yang prioritas atau kategorinya diubah. Jam SLA yang sedang berjalan tetap memakai target lamanya.
            </span>
          </p>
          <div className="flex flex-col divide-y divide-line">
            {ticketPriorities.map((p) => {
              const alwaysOn = isAlwaysOn(p, value.criticalAlwaysOn)
              const mode = alwaysOn ? '24x7' : 'business'
              return (
                <fieldset key={p} className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)] md:items-start">
                  <legend className="sr-only">Prioritas {priorityLabel(p)}</legend>
                  <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-start md:pt-7">
                    <Pill tone={priorityTone[p]}>{priorityLabel(p)}</Pill>
                    {alwaysOn ? <span className="text-xs text-subtle">selalu 24/7</span> : null}
                  </div>
                  {(['firstResponse', 'resolution'] as const).map((clock) => {
                    const a = value.targets[p][clock]
                    const minutes = toMinutes(a, day)
                    const id = `target-${p}-${clock}`
                    const error = errors[`targets.${p}.${clock}`]
                    return (
                      <Field key={clock} label={clock === 'firstResponse' ? 'Respons pertama' : 'Penyelesaian'} htmlFor={id} error={error}>
                        <div className="flex gap-2">
                          <Input
                            id={id}
                            type="number"
                            inputMode="decimal"
                            min={0}
                            step="any"
                            value={a.amount}
                            onChange={(e) => setTarget(p, clock, { amount: e.target.value })}
                            aria-invalid={Boolean(error)}
                            className="min-w-0 flex-1"
                          />
                          <Select
                            aria-label={`Satuan ${clock === 'firstResponse' ? 'respons pertama' : 'penyelesaian'} ${priorityLabel(p)}`}
                            value={a.unit}
                            onChange={(e) => setTarget(p, clock, { unit: e.target.value as Unit })}
                            className="w-auto"
                          >
                            {(['min', 'hour', 'day'] as const)
                              .filter((u) => u !== 'day' || !alwaysOn || a.unit === 'day')
                              .map((u) => (
                                <option key={u} value={u}>
                                  {unitLabel[u]}
                                </option>
                              ))}
                          </Select>
                        </div>
                        {!error ? (
                          <p className="text-xs text-subtle" aria-live="polite">
                            {Number.isFinite(minutes) && minutes >= 1 ? `= ${describeTarget(minutes, mode, calendar)}` : 'Isi angka lebih dari 0.'}
                          </p>
                        ) : null}
                      </Field>
                    )
                  })}
                </fieldset>
              )
            })}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Prioritas Kritis, peringatan & eskalasi" />
        <div className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-1">
            <Checkbox label="Kritis selalu 24/7" checked={value.criticalAlwaysOn} onChange={(e) => setAlwaysOn(e.target.checked)} />
            <p className="pl-6 text-xs text-subtle">Tiket berprioritas Kritis dihitung jam penuh (termasuk malam, akhir pekan, dan hari libur) di semua kategori.</p>
          </div>
          <Field
            label="Ambang peringatan"
            htmlFor="warn-percent"
            error={errors.warnPercent}
            hint="Petugas (atau agen kategori bila belum ditugaskan) menerima peringatan saat target terpakai sebesar ini. 50–95 %."
            className="sm:max-w-xs"
          >
            <div className="flex items-center gap-2">
              <Input
                id="warn-percent"
                type="number"
                min={50}
                max={95}
                step={1}
                value={value.warnPercent}
                onChange={(e) => set('warnPercent', e.target.value)}
                aria-invalid={Boolean(errors.warnPercent)}
                className="w-24"
              />
              <span className="text-sm text-muted">%</span>
            </div>
          </Field>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-fg">Email eskalasi</p>
            <p className="text-xs text-subtle">Supervisor yang ikut menerima email saat SLA terlewati (selain petugas dan agen kategori). Maksimal 20 alamat.</p>
            <EmailList
              name="escalationEmails"
              label="Email eskalasi"
              value={value.escalationEmails}
              onChange={(v) => set('escalationEmails', v)}
              errors={errors}
              max={20}
              placeholder="supervisor@df18.co.id"
            />
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Survei kepuasan (CSAT)" />
        <div className="flex flex-col gap-1 p-5">
          <Checkbox label="Minta penilaian pelanggan setelah tiket selesai" checked={value.csatEnabled} onChange={(e) => set('csatEnabled', e.target.checked)} />
          <p className="pl-6 text-xs text-subtle">Email &quot;tiket selesai&quot; memuat tautan penilaian 1–5 bintang; pelanggan dapat menilai sekali per tiket.</p>
        </div>
      </Card>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-bg/95 py-3 backdrop-blur">
        <p className="text-sm text-muted" aria-live="polite">
          {Object.keys(errors).length ? <span className="text-danger">Periksa isian yang ditandai.</span> : dirty ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan tersimpan.'}
        </p>
        <Button type="submit" disabled={pending || !dirty}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          Simpan pengaturan
        </Button>
      </div>
    </form>
  )
}
