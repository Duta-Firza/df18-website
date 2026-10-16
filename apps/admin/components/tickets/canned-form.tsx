'use client'

import { Button } from '@df18/ui/components/button'
import type { CannedResponse } from '@df18/ticketing'
import { MAX_MESSAGE_LENGTH } from '@df18/ticketing/model'
import { Loader2, Save, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox, Field, Input, Textarea } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { deleteCannedAction, saveCannedAction } from '@/lib/actions/tickets'

type Value = { title: string; bodyId: string; bodyEn: string; categoryIds: string[]; active: boolean; order: string }

const toValue = (c: CannedResponse | null): Value => ({
  title: c?.title ?? '',
  bodyId: c?.body.id ?? '',
  bodyEn: c?.body.en ?? '',
  categoryIds: c?.categoryIds ?? [],
  active: c?.active ?? true,
  order: String(c?.order ?? 0),
})

export function CannedForm({ canned, categories }: { canned: CannedResponse | null; categories: { value: string; label: string }[] }) {
  const [value, setValue] = useState(() => toValue(canned))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  const set = <K extends keyof Value>(k: K, v: Value[K]) => setValue((x) => ({ ...x, [k]: v }))
  const known = new Set(categories.map((c) => c.value))

  const save = () =>
    start(async () => {
      const res = await saveCannedAction(canned?.id ?? null, {
        title: value.title,
        body: { id: value.bodyId, ...(value.bodyEn.trim() ? { en: value.bodyEn } : {}) },
        categoryIds: value.categoryIds.filter((id) => known.has(id)),
        active: value.active,
        order: value.order.trim() === '' ? 0 : Number(value.order),
      })
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        return toast(res.error, 'error')
      }
      setErrors({})
      toast(res.message ?? 'Template disimpan.')
      if (!canned) router.replace(`/tickets/canned/${res.data.id}`)
      else router.refresh()
    })

  const remove = () => {
    if (!canned || !window.confirm(`Hapus template “${canned.title}”?`)) return
    start(async () => {
      const res = await deleteCannedAction(canned.id)
      if (!res.ok) return toast(res.error, 'error')
      toast(res.message ?? 'Template dihapus.')
      router.replace('/tickets/canned')
    })
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <Card>
        <CardHeader title="Template" description="Teks disisipkan ke kotak balasan dalam bahasa tiket (kembali ke Bahasa Indonesia bila versi Inggris kosong)." />
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <Field label="Judul" htmlFor="cr-title" error={errors.title} required hint="Hanya terlihat oleh staf di daftar template.">
            <Input id="cr-title" value={value.title} onChange={(e) => set('title', e.target.value)} maxLength={120} required aria-invalid={Boolean(errors.title)} />
          </Field>
          <Field label="Urutan" htmlFor="cr-order" error={errors.order}>
            <Input id="cr-order" type="number" step={1} value={value.order} onChange={(e) => set('order', e.target.value)} aria-invalid={Boolean(errors.order)} />
          </Field>
          <Field label="Isi (ID)" htmlFor="cr-body-id" error={errors['body.id'] ?? errors.body} required className="sm:col-span-2">
            <Textarea id="cr-body-id" rows={8} value={value.bodyId} onChange={(e) => set('bodyId', e.target.value)} maxLength={MAX_MESSAGE_LENGTH} required aria-invalid={Boolean(errors['body.id'])} />
          </Field>
          <Field label="Isi (EN)" htmlFor="cr-body-en" error={errors['body.en']} className="sm:col-span-2" hint="Opsional, dipakai untuk tiket berbahasa Inggris.">
            <Textarea id="cr-body-en" rows={8} value={value.bodyEn} onChange={(e) => set('bodyEn', e.target.value)} maxLength={MAX_MESSAGE_LENGTH} aria-invalid={Boolean(errors['body.en'])} />
          </Field>
          <Checkbox label="Aktif (muncul di pilihan template)" checked={value.active} onChange={(e) => set('active', e.target.checked)} className="sm:col-span-2" />
        </div>
      </Card>
      <Card>
        <CardHeader title="Kategori" description="Kosongkan untuk semua kategori." />
        <div className="flex flex-col gap-2 p-5">
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Kategori template">
            {categories.map((c) => (
              <li key={c.value}>
                <Checkbox
                  label={c.label}
                  checked={value.categoryIds.includes(c.value)}
                  onChange={(e) => set('categoryIds', e.target.checked ? [...value.categoryIds, c.value] : value.categoryIds.filter((x) => x !== c.value))}
                  className="w-full rounded-lg border border-line px-3 py-2 hover:border-line-strong"
                />
              </li>
            ))}
          </ul>
          <p className="text-xs text-subtle">{value.categoryIds.length ? `${value.categoryIds.length} kategori dipilih.` : 'Berlaku untuk semua kategori.'}</p>
          {errors.categoryIds ? <p className="text-xs text-danger">{errors.categoryIds}</p> : null}
        </div>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {canned ? (
          <Button type="button" variant="ghost" size="sm" className="text-danger" onClick={remove} disabled={pending}>
            <Trash2 aria-hidden /> Hapus template
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />} {canned ? 'Simpan template' : 'Buat template'}
        </Button>
      </div>
    </form>
  )
}
