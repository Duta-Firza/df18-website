'use client'

import type { CollectionName } from '@df18/db/admin'
import { Button } from '@df18/ui/components/button'
import { Loader2, Save, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import type { JsonSchema } from '@/components/form/json-schema'
import { SchemaForm } from '@/components/form/schema-form'
import { Card } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { deleteCollectionAction, saveCollectionAction } from '@/lib/actions/collections'

export function CollectionEditor({
  name,
  id,
  schema,
  initial,
  canWrite,
  canDelete,
  services,
}: {
  name: CollectionName
  id: string | null
  schema: JsonSchema
  initial: Record<string, unknown>
  canWrite: boolean
  canDelete: boolean
  services: { pillar: string; slug: string; label: string }[]
}) {
  const [value, setValue] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()

  const save = () =>
    start(async () => {
      const res = await saveCollectionAction(name, id, value)
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        toast(res.error, 'error')
        return
      }
      setErrors({})
      setDirty(false)
      toast(res.revalidated === false ? 'Tersimpan, tetapi situs publik gagal diperbarui — coba lagi nanti.' : 'Tersimpan dan situs diperbarui.', res.revalidated === false ? 'info' : 'success')
      if (!id) router.replace(`/collections/${name}/${res.data.id}`)
      else router.refresh()
    })

  const remove = () => {
    if (!id || !window.confirm('Hapus item ini? Tindakan ini tidak dapat dibatalkan.')) return
    start(async () => {
      const res = await deleteCollectionAction(name, id)
      if (!res.ok) return toast(res.error, 'error')
      toast('Dihapus.')
      router.replace(name === 'services' ? '/solutions' : `/collections/${name}`)
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5 sm:p-6">
        <fieldset disabled={!canWrite} className="contents">
          <SchemaForm
            schema={schema}
            value={value}
            onChange={(v) => {
              setValue(v)
              setDirty(true)
            }}
            context={{ errors, services }}
            omit={name === 'pillars' ? ['key'] : []}
          />
        </fieldset>
      </Card>
      {canWrite ? (
        <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-3 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <p className="text-sm text-muted">{dirty ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan tersimpan.'}</p>
          <div className="flex gap-2">
            {canDelete ? (
              <Button variant="ghost" onClick={remove} disabled={pending} className="text-danger">
                <Trash2 aria-hidden /> Hapus
              </Button>
            ) : null}
            <Button onClick={save} disabled={pending || (!dirty && Boolean(id))}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              Simpan
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
