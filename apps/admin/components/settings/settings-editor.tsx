'use client'

import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { Loader2, Save } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import type { JsonSchema } from '@/components/form/json-schema'
import { SchemaForm } from '@/components/form/schema-form'
import { Card } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { saveSettingsAction } from '@/lib/actions/settings'

/** Settings split into sections, each rendered from its part of the settings schema. */
const sections: { title: string; keys: string[] }[] = [
  { title: 'Identitas', keys: ['companyName', 'brandName', 'tagline', 'description'] },
  { title: 'Kontak', keys: ['address', 'phones', 'emails', 'officeHours', 'socHours'] },
  { title: 'Notifikasi', keys: ['notifications'] },
  { title: 'Navigasi header', keys: ['navigation'] },
  { title: 'DF18-CSIRT & security.txt', keys: ['csirt', 'securityTxtExpires'] },
  { title: 'Ticker & angka kunci', keys: ['ticker', 'stats'] },
]

export function SettingsEditor({ schema, initial, canWrite }: { schema: JsonSchema; initial: Record<string, unknown>; canWrite: boolean }) {
  const [value, setValue] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [active, setActive] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()

  const sectionSchema = (keys: string[]): JsonSchema => ({
    ...schema,
    properties: Object.fromEntries(keys.map((k) => [k, schema.properties![k]!])),
    required: schema.required?.filter((k) => keys.includes(k)),
  })
  const errorCount = (keys: string[]) => Object.keys(errors).filter((p) => keys.includes(p.split('.')[0]!)).length

  const save = () =>
    start(async () => {
      const res = await saveSettingsAction(value)
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        const first = sections.findIndex((s) => Object.keys(res.fieldErrors ?? {}).some((p) => s.keys.includes(p.split('.')[0]!)))
        if (first >= 0) setActive(first)
        return toast(res.error, 'error')
      }
      setErrors({})
      setDirty(false)
      toast(res.revalidated === false ? 'Tersimpan, tetapi situs publik gagal diperbarui.' : 'Pengaturan tersimpan dan situs diperbarui.', res.revalidated === false ? 'info' : 'success')
      router.refresh()
    })

  return (
    <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <nav aria-label="Bagian pengaturan" className="flex gap-1 overflow-x-auto lg:flex-col">
        {sections.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => setActive(i)}
            className={cn('flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm whitespace-nowrap', active === i ? 'bg-primary/10 font-medium text-fg' : 'text-muted hover:bg-surface-2 hover:text-fg')}
          >
            {s.title}
            {errorCount(s.keys) ? <span className="rounded-full bg-danger px-1.5 font-mono text-[10px] text-white">{errorCount(s.keys)}</span> : null}
          </button>
        ))}
      </nav>
      <div className="flex flex-col gap-4">
        <Card className="p-5 sm:p-6">
          <fieldset disabled={!canWrite} className="contents">
            <SchemaForm
              key={active}
              schema={sectionSchema(sections[active]!.keys)}
              value={value}
              onChange={(v) => {
                setValue(v)
                setDirty(true)
              }}
              context={{ errors }}
            />
          </fieldset>
        </Card>
        {canWrite ? (
          <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t border-line bg-bg/95 py-3 backdrop-blur">
            <p className="text-sm text-muted">{dirty ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan tersimpan.'}</p>
            <Button onClick={save} disabled={pending || !dirty}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              Simpan pengaturan
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
