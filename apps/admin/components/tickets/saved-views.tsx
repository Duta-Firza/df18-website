'use client'

import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { BookmarkPlus, Loader2, Users, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { Checkbox, Field, Input } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { deleteTicketViewAction, saveTicketViewAction } from '@/lib/actions/tickets'

export type SavedView = { id: string; name: string; query: string; shared: boolean; removable: boolean; active: boolean }

/** Saved queue filters: personal views, plus shared ones (sharing needs ticket:manage). */
export function SavedViews({ views, query, canShare }: { views: SavedView[]; query: string; canShare: boolean }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()

  const remove = (view: SavedView) => {
    if (!window.confirm(`Hapus tampilan “${view.name}”?`)) return
    start(async () => {
      const res = await deleteTicketViewAction(view.id)
      if (!res.ok) return toast(res.error, 'error')
      toast(res.message ?? 'Tampilan dihapus.')
      router.refresh()
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-mono text-[11px] tracking-wider text-subtle uppercase">Tampilan</span>
      {views.map((v) => (
        <span
          key={v.id}
          className={cn(
            'inline-flex items-center rounded-lg border text-sm',
            v.active ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:text-fg',
          )}
        >
          <Link href={v.query ? `/tickets?${v.query}` : '/tickets'} className="inline-flex items-center gap-1.5 py-1 pr-2 pl-2.5">
            {v.shared ? <Users className="size-3.5 text-subtle" aria-label="Dibagikan" /> : null}
            {v.name}
          </Link>
          {v.removable ? (
            <button type="button" onClick={() => remove(v)} disabled={pending} aria-label={`Hapus tampilan ${v.name}`} className="border-l border-line px-1.5 py-1 text-subtle hover:text-danger">
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </span>
      ))}
      <Button variant="ghost" size="sm" className="h-8" onClick={() => setOpen(true)}>
        <BookmarkPlus aria-hidden /> Simpan tampilan ini
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Simpan tampilan">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const form = new FormData(e.currentTarget)
            start(async () => {
              const res = await saveTicketViewAction({ name: form.get('name'), query, shared: form.get('shared') === 'on' })
              if (!res.ok) {
                setError(res.fieldErrors?.name ?? res.error)
                return
              }
              setError(undefined)
              setOpen(false)
              toast(res.message ?? 'Tampilan disimpan.')
              router.refresh()
            })
          }}
        >
          <Field label="Nama tampilan" htmlFor="view-name" error={error} required>
            <Input id="view-name" name="name" maxLength={60} required aria-invalid={Boolean(error)} placeholder="mis. Kritis belum ditugaskan" />
          </Field>
          <p className="text-xs break-all text-subtle">
            Filter: <span className="font-mono">{query ? decodeURIComponent(query.replace(/\+/g, ' ')) : 'Aktif (bawaan)'}</span>
          </p>
          {canShare ? <Checkbox name="shared" label="Bagikan ke semua petugas tiket" /> : null}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Simpan
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
