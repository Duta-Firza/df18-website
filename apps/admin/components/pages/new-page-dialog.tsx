'use client'

import { Button } from '@df18/ui/components/button'
import { Loader2, Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { slugify } from '@/components/posts/slugify'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input, Select } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { createPageAction } from '@/lib/actions/pages'

/** "Halaman baru" button + dialog (site, slug, ID/EN title) → creates a draft page and opens the editor. */
export function NewPageButton({ csirtPrefix }: { csirtPrefix: string }) {
  const [open, setOpen] = useState(false)
  const [site, setSite] = useState<'corporate' | 'csirt'>('corporate')
  const [titleId, setTitleId] = useState('')
  const [titleEn, setTitleEn] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()

  const close = () => {
    setOpen(false)
    setErrors({})
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    start(async () => {
      const res = await createPageAction({ site, slug, title: { id: titleId, en: titleEn } })
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        if (!res.fieldErrors) toast(res.error, 'error')
        return
      }
      toast(res.message ?? 'Halaman dibuat.')
      router.push(`/pages/${res.data.id}`)
    })
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus aria-hidden /> Halaman baru
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Halaman baru"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={close}>
              Batal
            </Button>
            <Button size="sm" type="submit" form="new-page-form" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Buat halaman
            </Button>
          </>
        }
      >
        <form id="new-page-form" onSubmit={submit} className="flex flex-col gap-4">
          <Field label="Situs" htmlFor="np-site" required>
            <Select
              id="np-site"
              value={site}
              onChange={(e) => setSite(e.target.value as 'corporate' | 'csirt')}
            >
              <option value="corporate">Situs utama</option>
              <option value="csirt">DF18-CSIRT</option>
            </Select>
          </Field>
          <Field
            label="Judul (Indonesia)"
            htmlFor="np-title-id"
            required
            error={errors['title.id'] ?? errors.title}
          >
            <Input
              id="np-title-id"
              value={titleId}
              required
              aria-invalid={Boolean(errors['title.id'])}
              onChange={(e) => {
                setTitleId(e.target.value)
                if (!slugTouched) setSlug(slugify(e.target.value))
              }}
            />
          </Field>
          <Field
            label="Judul (Inggris)"
            htmlFor="np-title-en"
            hint="Opsional — bisa diisi nanti."
            error={errors['title.en']}
          >
            <Input id="np-title-en" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
          </Field>
          <Field
            label="Slug (URL)"
            htmlFor="np-slug"
            required
            error={errors.slug}
            hint={`Alamat halaman: ${site === 'csirt' ? csirtPrefix : '/'}${slug || '…'}`}
          >
            <Input
              id="np-slug"
              value={slug}
              required
              aria-invalid={Boolean(errors.slug)}
              className="font-mono"
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(e.target.value)
              }}
            />
          </Field>
          {errors[''] ? <p className="text-sm text-danger">{errors['']}</p> : null}
        </form>
      </Dialog>
    </>
  )
}
