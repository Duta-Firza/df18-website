'use client'

import { Button } from '@df18/ui/components/button'
import type { TicketCategory, TicketPriority } from '@df18/ticketing'
import { Loader2, Save, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Card, CardHeader } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { deleteCategoryAction, saveCategoryAction } from '@/lib/actions/tickets'
import { EmailList } from './email-list'
import { priorityOptions } from './labels'

export type AgentOption = { id: string; name: string; email: string; role: string; roleLabel: string; seesAll: boolean; banned: boolean }

type Value = {
  key: string
  nameId: string
  nameEn: string
  descId: string
  descEn: string
  visibility: TicketCategory['visibility']
  calendar: TicketCategory['calendar']
  defaultPriority: TicketPriority
  agentIds: string[]
  autoAssign: boolean
  notifyEmails: string[]
  active: boolean
  order: string
}

const toValue = (c: TicketCategory | null): Value => ({
  key: c?.key ?? '',
  nameId: c?.name.id ?? '',
  nameEn: c?.name.en ?? '',
  descId: c?.description?.id ?? '',
  descEn: c?.description?.en ?? '',
  visibility: c?.visibility ?? 'public',
  calendar: c?.calendar ?? 'business',
  defaultPriority: c?.defaultPriority ?? 'medium',
  agentIds: c?.agentIds ?? [],
  autoAssign: c?.autoAssign ?? false,
  notifyEmails: c?.notifyEmails ?? [],
  active: c?.active ?? true,
  order: String(c?.order ?? 0),
})

/** Payload for `categoryInputSchema` (empty optional texts are left out). */
const toInput = (v: Value) => ({
  key: v.key,
  name: { id: v.nameId, ...(v.nameEn.trim() ? { en: v.nameEn } : {}) },
  ...(v.descId.trim() || v.descEn.trim()
    ? { description: { ...(v.descId.trim() ? { id: v.descId } : {}), ...(v.descEn.trim() ? { en: v.descEn } : {}) } }
    : {}),
  visibility: v.visibility,
  calendar: v.calendar,
  defaultPriority: v.defaultPriority,
  agentIds: v.agentIds,
  autoAssign: v.autoAssign,
  notifyEmails: v.notifyEmails,
  active: v.active,
  order: v.order.trim() === '' ? 0 : Number(v.order),
})

export function CategoryForm({ category, agents }: { category: TicketCategory | null; agents: AgentOption[] }) {
  const [value, setValue] = useState(() => toValue(category))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState(false)
  const [deleteError, setDeleteError] = useState<string>()
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  const set = <K extends keyof Value>(k: K, v: Value[K]) => setValue((x) => ({ ...x, [k]: v }))
  const known = new Set(agents.map((a) => a.id))
  const missing = value.agentIds.filter((id) => !known.has(id))

  const save = () =>
    start(async () => {
      // Drop empty email rows first so error indexes match the rows on screen.
      const notifyEmails = value.notifyEmails.map((e) => e.trim()).filter(Boolean)
      if (notifyEmails.length !== value.notifyEmails.length) set('notifyEmails', notifyEmails)
      const res = await saveCategoryAction(category?.id ?? null, toInput({ ...value, notifyEmails, agentIds: value.agentIds.filter((id) => known.has(id)) }))
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        return toast(res.error, 'error')
      }
      setErrors({})
      toast(res.message ?? 'Kategori disimpan.')
      if (!category) router.replace(`/tickets/categories/${res.data.id}`)
      else router.refresh()
    })

  const remove = () =>
    start(async () => {
      const res = await deleteCategoryAction(category!.id)
      if (!res.ok) {
        setDeleteError(res.error)
        return toast(res.error, 'error')
      }
      toast(res.message ?? 'Kategori dihapus.')
      router.replace('/tickets/categories')
    })

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <Card>
        <CardHeader title="Kategori" />
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
          <Field label="Kunci" htmlFor="cat-key" error={errors.key} hint="Pengenal tetap: huruf kecil, angka, dan tanda hubung (mis. core-banking)." required>
            <Input id="cat-key" value={value.key} onChange={(e) => set('key', e.target.value)} className="font-mono" aria-invalid={Boolean(errors.key)} required />
          </Field>
          <Field label="Urutan" htmlFor="cat-order" error={errors.order} hint="Angka kecil tampil lebih dulu.">
            <Input id="cat-order" type="number" step={1} value={value.order} onChange={(e) => set('order', e.target.value)} aria-invalid={Boolean(errors.order)} />
          </Field>
          <Field label="Nama (ID)" htmlFor="cat-name-id" error={errors['name.id'] ?? errors.name} required>
            <Input id="cat-name-id" value={value.nameId} onChange={(e) => set('nameId', e.target.value)} aria-invalid={Boolean(errors['name.id'])} required />
          </Field>
          <Field label="Nama (EN)" htmlFor="cat-name-en" error={errors['name.en']}>
            <Input id="cat-name-en" value={value.nameEn} onChange={(e) => set('nameEn', e.target.value)} aria-invalid={Boolean(errors['name.en'])} />
          </Field>
          <Field label="Deskripsi (ID)" htmlFor="cat-desc-id" error={errors['description.id']} hint="Ditampilkan di portal saat pelanggan memilih kategori.">
            <Textarea id="cat-desc-id" rows={3} value={value.descId} onChange={(e) => set('descId', e.target.value)} aria-invalid={Boolean(errors['description.id'])} />
          </Field>
          <Field label="Deskripsi (EN)" htmlFor="cat-desc-en" error={errors['description.en']}>
            <Textarea id="cat-desc-en" rows={3} value={value.descEn} onChange={(e) => set('descEn', e.target.value)} aria-invalid={Boolean(errors['description.en'])} />
          </Field>
          <Field label="Visibilitas" htmlFor="cat-visibility" error={errors.visibility}>
            <Select id="cat-visibility" value={value.visibility} onChange={(e) => set('visibility', e.target.value as Value['visibility'])}>
              <option value="public">Publik — dapat dipilih pelanggan di portal</option>
              <option value="restricted">Terbatas — hanya staf & formulir khusus</option>
            </Select>
          </Field>
          <Field label="Kalender SLA" htmlFor="cat-calendar" error={errors.calendar}>
            <Select id="cat-calendar" value={value.calendar} onChange={(e) => set('calendar', e.target.value as Value['calendar'])}>
              <option value="business">Jam kerja</option>
              <option value="24x7">24×7</option>
            </Select>
          </Field>
          <Field label="Prioritas bawaan" htmlFor="cat-priority" error={errors.defaultPriority}>
            <Select id="cat-priority" value={value.defaultPriority} onChange={(e) => set('defaultPriority', e.target.value as TicketPriority)}>
              {priorityOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status" error={errors.active}>
            <Checkbox label="Aktif (dapat dipilih untuk tiket baru)" checked={value.active} onChange={(e) => set('active', e.target.checked)} className="py-2" />
          </Field>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Agen"
          description="Agen hanya melihat dan menerima notifikasi tiket dari kategori yang mencantumkan namanya. Admin dan Super Admin selalu melihat semua kategori, jadi tidak perlu dicantumkan."
        />
        <div className="flex flex-col gap-3 p-5">
          {agents.length ? (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Pilih agen">
              {agents.map((a) => (
                <li key={a.id}>
                  <label className="flex items-start gap-3 rounded-lg border border-line px-3 py-2 text-sm hover:border-line-strong">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 accent-[var(--primary)]"
                      checked={value.agentIds.includes(a.id)}
                      onChange={(e) => set('agentIds', e.target.checked ? [...value.agentIds, a.id] : value.agentIds.filter((x) => x !== a.id))}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-fg">
                        {a.name} {a.banned ? <span className="text-xs text-danger">(nonaktif)</span> : null}
                      </span>
                      <span className="block truncate text-xs text-subtle">
                        {a.email} · {a.roleLabel}
                        {a.seesAll ? ' · melihat semua kategori' : ''}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Belum ada pengguna yang dapat membaca tiket. Undang pengguna dengan role Agent Support dari halaman Pengguna.</p>
          )}
          {missing.length ? <p className="text-xs text-power">{missing.length} agen tersimpan tidak lagi terdaftar dan akan dihapus saat disimpan.</p> : null}
          {errors.agentIds ? <p className="text-xs text-danger">{errors.agentIds}</p> : null}
          <div className="mt-1 flex flex-col gap-1 border-t border-line pt-4">
            <Checkbox
              label="Penugasan otomatis bergiliran (round-robin) ke agent kategori ini"
              checked={value.autoAssign}
              onChange={(e) => set('autoAssign', e.target.checked)}
            />
            <p className="pl-6 text-xs text-subtle">
              Tiket baru dari pelanggan langsung ditugaskan bergiliran ke agen yang dicentang di atas (akun nonaktif dilewati). Tiket yang dibuat staf tidak ikut digilir.
            </p>
            {value.autoAssign && !value.agentIds.filter((id) => known.has(id)).length ? (
              <p className="pl-6 text-xs text-power">Belum ada agen yang dicentang: tiket baru tetap belum ditugaskan sampai agen ditambahkan.</p>
            ) : null}
            {errors.autoAssign ? <p className="pl-6 text-xs text-danger">{errors.autoAssign}</p> : null}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Email tambahan untuk tiket baru"
          description="Selain agen kategori, alamat ini menerima email setiap ada tiket baru di kategori ini (mis. sirt@csirt.df18.co.id untuk laporan DF18-CSIRT). Maksimal 10 alamat."
        />
        <div className="p-5">
          <EmailList
            name="notifyEmails"
            label="Email tambahan"
            value={value.notifyEmails}
            onChange={(v) => set('notifyEmails', v)}
            errors={errors}
            max={10}
            placeholder="sirt@csirt.df18.co.id"
          />
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {category ? (
          <Button type="button" variant="ghost" size="sm" className="text-danger" onClick={() => setConfirm(true)}>
            <Trash2 aria-hidden /> Hapus kategori
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />} {category ? 'Simpan kategori' : 'Buat kategori'}
        </Button>
      </div>

      {category ? (
        <Dialog
          open={confirm}
          onClose={() => {
            setConfirm(false)
            setDeleteError(undefined)
          }}
          title="Hapus kategori?"
          footer={
            <>
              <Button variant="ghost" onClick={() => setConfirm(false)}>
                Batal
              </Button>
              <Button variant="danger" disabled={pending} onClick={remove}>
                {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />} Hapus
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted">
            Kategori <span className="font-mono text-fg">{category.key}</span> hanya dapat dihapus bila belum pernah dipakai tiket. Kategori yang sudah dipakai sebaiknya
            dinonaktifkan.
          </p>
          {deleteError ? (
            <p role="alert" className="mt-3 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-fg">
              {deleteError}
            </p>
          ) : null}
        </Dialog>
      ) : null}
    </form>
  )
}
