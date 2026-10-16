'use client'

import { Button, buttonVariants } from '@df18/ui/components/button'
import {
  CalendarClock,
  ExternalLink,
  Eye,
  FileDown,
  Loader2,
  Save,
  Send,
  Trash2,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState, useTransition, type ReactNode } from 'react'
import type { JsonSchema } from '@/components/form/json-schema'
import { SchemaForm } from '@/components/form/schema-form'
import { defaultScheduleValue, ScheduleDialog } from '@/components/pages/schedule-dialog'
import { useUnsavedGuard } from '@/components/pages/use-unsaved-guard'
import { Card, CardHeader, Pill } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import {
  deletePostAction,
  postPreviewUrlAction,
  savePostAction,
  type PostSaveMode,
} from '@/lib/actions/posts'
import { idText } from '@/lib/format'
import { PostStatusPill, type PostState } from './post-status'
import { slugify } from './slugify'

/**
 * Post editor: SchemaForm over `postSchema` (rich text per language, cover via the media picker) with
 * draft / publish now / schedule / preview / delete controls.
 */
export function PostEditor({
  id,
  initial,
  state,
  publishedAt,
  schema,
  publicUrl,
  perms,
}: {
  id: string | null
  initial: Record<string, unknown>
  state: PostState
  publishedAt: string | null
  schema: JsonSchema
  publicUrl: string | null
  perms: { write: boolean; publish: boolean; remove: boolean }
}) {
  const router = useRouter()
  const toast = useToast()
  const [pending, start] = useTransition()
  const [busy, setBusy] = useState<string | null>(null)
  const [value, setValue] = useState(initial)
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [autoSlug, setAutoSlug] = useState(!id)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduleInitial, setScheduleInitial] = useState('')

  const snapshot = useMemo(() => JSON.stringify(value), [value])
  const dirty = snapshot !== baseline
  const live = state === 'published'
  const isPublic = state !== 'draft'
  useUnsavedGuard(dirty)

  const run = (name: string, fn: () => Promise<void>) => {
    setBusy(name)
    start(async () => {
      try {
        await fn()
      } finally {
        setBusy(null)
      }
    })
  }
  const icon = (name: string, idle: ReactNode) =>
    busy === name ? <Loader2 className="animate-spin" aria-hidden /> : idle

  const onChange = (next: Record<string, unknown>) => {
    if (autoSlug) {
      if (next.slug !== value.slug) setAutoSlug(false)
      else {
        const suggested = slugify(idText(next.title))
        if (suggested !== next.slug) next = { ...next, slug: suggested }
      }
    }
    setValue(next)
  }

  /** Save with the given mode; returns the saved id (or null on failure). */
  const save = async (mode: PostSaveMode, publishAt?: string): Promise<string | null> => {
    const snap = snapshot
    const res = await savePostAction(id, value, mode, publishAt)
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {})
      toast(res.fieldErrors?.publishedAt ?? res.error, 'error')
      return null
    }
    setErrors({})
    setBaseline(snap)
    setAutoSlug(false)
    toast(
      res.revalidated === false
        ? `${res.message ?? 'Tersimpan.'} Cache situs publik gagal diperbarui — coba lagi nanti.`
        : (res.message ?? 'Tersimpan.'),
      res.revalidated === false ? 'info' : 'success',
    )
    return res.data.id
  }

  const after = (savedId: string) => {
    if (!id) router.replace(`/posts/${savedId}`)
    else router.refresh()
  }

  const onSaveDraft = () => {
    if (
      live &&
      !window.confirm(
        'Jadikan draf? Artikel ini akan hilang dari situs publik sampai diterbitkan lagi.',
      )
    )
      return
    run('draft', async () => {
      const saved = await save('draft')
      if (saved) after(saved)
    })
  }

  const onKeep = () =>
    run('keep', async () => {
      const saved = await save('keep')
      if (saved) after(saved)
    })

  const onPublish = () =>
    run('publish', async () => {
      const saved = await save('publish')
      if (saved) after(saved)
    })

  const onSchedule = (iso: string) =>
    run('schedule', async () => {
      const saved = await save('schedule', iso)
      if (!saved) return
      setScheduleOpen(false)
      after(saved)
    })

  const onCancelSchedule = () =>
    run('draft', async () => {
      const saved = await save('draft')
      if (!saved) return
      setScheduleOpen(false)
      after(saved)
    })

  const onPreview = () => {
    if (
      dirty &&
      live &&
      perms.write &&
      !window.confirm(
        'Perubahan akan disimpan dan langsung tampil di situs karena artikel ini sudah terbit. Lanjutkan?',
      )
    )
      return
    // Open the tab synchronously (popup blockers), then point it at the signed preview link.
    const win = window.open('', '_blank')
    run('preview', async () => {
      let postId = id
      // Read-only users preview the saved version; their local edits are not saved.
      if ((dirty || !postId) && perms.write) {
        postId = await save(isPublic ? 'keep' : 'draft')
      }
      if (!postId) return void win?.close()
      const res = await postPreviewUrlAction(postId)
      if (!res.ok) {
        win?.close()
        return void toast(res.error, 'error')
      }
      if (win) {
        win.opener = null
        win.location.href = res.data
      } else window.open(res.data, '_blank', 'noopener')
      if (postId !== id || (dirty && perms.write)) after(postId)
    })
  }

  const onDelete = () => {
    if (
      !id ||
      !window.confirm('Hapus artikel ini secara permanen? Tindakan ini tidak dapat dibatalkan.')
    )
      return
    run('delete', async () => {
      const res = await deletePostAction(id)
      if (!res.ok) return void toast(res.error, 'error')
      setBaseline(snapshot)
      toast('Artikel dihapus.')
      router.replace('/posts')
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="z-20 -mt-2 md:sticky md:top-16 -mx-4 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            {id ? (
              <PostStatusPill state={state} publishedAt={publishedAt} />
            ) : (
              <Pill tone="neutral">Baru</Pill>
            )}
            {dirty ? (
              <Pill tone="warning">
                <span className="size-1.5 rounded-full bg-current" aria-hidden /> Belum disimpan
              </Pill>
            ) : id ? (
              <span className="text-xs text-subtle">Semua perubahan tersimpan</span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {live && publicUrl ? (
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                <ExternalLink aria-hidden /> Lihat di situs
              </a>
            ) : null}
            {perms.write || id ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onPreview}
                disabled={pending || (!id && !perms.write)}
              >
                {icon('preview', <Eye aria-hidden />)} Pratinjau
              </Button>
            ) : null}
            {perms.write && (!isPublic || perms.publish) ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onSaveDraft}
                disabled={pending || (state === 'draft' && !!id && !dirty)}
              >
                {icon('draft', <FileDown aria-hidden />)}{' '}
                {live ? 'Jadikan draf' : 'Simpan sebagai draf'}
              </Button>
            ) : null}
            {perms.write && perms.publish ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setScheduleInitial(
                    defaultScheduleValue(state === 'scheduled' ? publishedAt : null),
                  )
                  setScheduleOpen(true)
                }}
                disabled={pending}
              >
                <CalendarClock aria-hidden /> {state === 'scheduled' ? 'Jadwal' : 'Jadwalkan'}
              </Button>
            ) : null}
            {perms.write && perms.publish && state === 'scheduled' ? (
              <Button variant="secondary" size="sm" onClick={onKeep} disabled={pending || !dirty}>
                {icon('keep', <Save aria-hidden />)} Simpan perubahan
              </Button>
            ) : null}
            {perms.write && perms.publish ? (
              live ? (
                <Button size="sm" onClick={onKeep} disabled={pending || !dirty}>
                  {icon('keep', <Save aria-hidden />)} Simpan perubahan
                </Button>
              ) : (
                <Button size="sm" onClick={onPublish} disabled={pending}>
                  {icon('publish', <Send aria-hidden />)} Terbitkan sekarang
                </Button>
              )
            ) : null}
          </div>
        </div>
      </div>

      <Card className="p-5 sm:p-6">
        <fieldset disabled={!perms.write} className="contents">
          <SchemaForm schema={schema} value={value} onChange={onChange} context={{ errors }} />
        </fieldset>
        {errors[''] ? <p className="mt-4 text-sm text-danger">{errors['']}</p> : null}
      </Card>

      {id && perms.remove ? (
        <Card>
          <CardHeader
            title="Hapus artikel"
            description="Artikel dihapus dari Newsroom dan tidak dapat dikembalikan dari sini."
          />
          <div className="p-5">
            <Button variant="danger" size="sm" onClick={onDelete} disabled={pending}>
              {icon('delete', <Trash2 aria-hidden />)} Hapus artikel
            </Button>
          </div>
        </Card>
      ) : null}

      <ScheduleDialog
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        initial={scheduleInitial}
        current={state === 'scheduled' ? publishedAt : null}
        pending={pending}
        note={`Artikel tampil di Newsroom pada waktu ini${dirty ? '; perubahan yang belum disimpan ikut disimpan' : ''}. Waktu sesuai zona waktu perangkat Anda.`}
        onSchedule={onSchedule}
        onCancelSchedule={state === 'scheduled' ? onCancelSchedule : undefined}
      />
    </div>
  )
}
