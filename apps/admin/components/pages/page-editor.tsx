'use client'

import type { BlockType } from '@df18/content/blocks'
import { Button, buttonVariants } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import {
  CalendarClock,
  ChevronDown,
  CircleAlert,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Loader2,
  Plus,
  Save,
  Send,
  Trash2,
  Undo2,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useRef, useState, useTransition, type ReactNode } from 'react'
import { concrete, createDefault, type JsonSchema } from '@/components/form/json-schema'
import { SchemaForm, type FormContext } from '@/components/form/schema-form'
import { Card, CardHeader, EmptyState, Pill } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import {
  cancelPageScheduleAction,
  deletePageAction,
  discardPageDraftAction,
  getPageRevisionAction,
  listPageRevisionsAction,
  pagePreviewUrlAction,
  publishPageAction,
  savePageDraftAction,
  schedulePageAction,
  unpublishPageAction,
  type PageContent,
  type PageRevisionSummary,
} from '@/lib/actions/pages'
import { formatDateTime, idText } from '@/lib/format'
import { AddBlockDialog } from './add-block-dialog'
import { BlockList, type BlockItem, type BlockValue } from './block-list'
import { uniqueBlockId } from './block-meta'
import { PageStatusPills } from './page-status'
import { RevisionsDialog } from './revisions-dialog'
import { defaultScheduleValue, ScheduleDialog } from './schedule-dialog'
import { useUnsavedGuard } from './use-unsaved-guard'

export type EditorValue = PageContent

export type EditorPage = {
  id: string
  site: 'corporate' | 'csirt'
  slug: string
  status: string
  hasDraft: boolean
  publishAt: string | null
  publishedAt: string | null
  updatedAt: string
  editing: EditorValue
}

type Meta = { title: Record<string, unknown>; seo: Record<string, unknown> }
type Errors = {
  meta: Record<string, string>
  blocks: Record<string, Record<string, string>>
  general: string[]
}

const noErrors: Errors = { meta: {}, blocks: {}, general: [] }
const toMeta = (v: EditorValue): Meta => ({ title: v.title, seo: v.seo ?? { noindex: false } })
const toItems = (blocks: BlockValue[] | undefined, prefix: string): BlockItem[] =>
  (blocks ?? []).map((block, i) => ({ key: `${prefix}${i}`, block }))
/** Empty data for a new block, including the schema defaults of optional fields (e.g. `visual: 'none'`). */
function newBlockData(schema: JsonSchema): Record<string, unknown> {
  const data = (createDefault(schema) ?? {}) as Record<string, unknown>
  for (const [key, prop] of Object.entries(concrete(schema).properties ?? {})) {
    const fallback = concrete(prop).default
    if (data[key] === undefined && fallback !== undefined) data[key] = structuredClone(fallback)
  }
  return data
}

const serialize = (meta: Meta, items: BlockItem[]) =>
  JSON.stringify({ title: meta.title, seo: meta.seo, blocks: items.map((i) => i.block) })

/**
 * Page editor: title/SEO panel, sortable block list, and the draft → preview → publish workflow.
 * Content is edited locally and only sent to the server on "Simpan draf" (or before preview/publish/schedule).
 */
export function PageEditor({
  page,
  publicUrl,
  metaSchema,
  blockSchemas,
  services,
  perms,
}: {
  page: EditorPage
  publicUrl: string
  metaSchema: JsonSchema
  blockSchemas: Record<BlockType, JsonSchema>
  services: FormContext['services']
  perms: { write: boolean; publish: boolean; remove: boolean }
}) {
  const router = useRouter()
  const toast = useToast()
  const [pending, start] = useTransition()
  const [busy, setBusy] = useState<string | null>(null)
  const [meta, setMeta] = useState<Meta>(() => toMeta(page.editing))
  const [items, setItems] = useState<BlockItem[]>(() => toItems(page.editing.blocks, 'b'))
  const [baseline, setBaseline] = useState(() =>
    serialize(toMeta(page.editing), toItems(page.editing.blocks, 'b')),
  )
  const [formKey, setFormKey] = useState(0)
  const keySeq = useRef(0)
  const [open, setOpen] = useState<Set<string>>(() => new Set())
  const [metaOpen, setMetaOpen] = useState(false)
  const [errors, setErrors] = useState<Errors>(noErrors)
  const [dialog, setDialog] = useState<null | 'add' | 'schedule' | 'history'>(null)
  const [scheduleInitial, setScheduleInitial] = useState('')
  const [revisions, setRevisions] = useState<PageRevisionSummary[] | null>(null)
  const [restoring, setRestoring] = useState<string | null>(null)

  const snapshot = useMemo(() => serialize(meta, items), [meta, items])
  const dirty = snapshot !== baseline
  const live = page.status === 'published'
  const editable = perms.write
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

  /** Server field errors → the title/SEO panel or the right block's form (by its position at save time). */
  const applyErrors = (fieldErrors: Record<string, string> | undefined, at: BlockItem[]) => {
    const next: Errors = { meta: {}, blocks: {}, general: [] }
    for (const [path, message] of Object.entries(fieldErrors ?? {})) {
      const m = /^blocks\.(\d+)(?:\.(.*))?$/.exec(path)
      const item = m ? at[Number(m[1])] : undefined
      if (m && item) {
        const rest = m[2] ?? ''
        const key = rest.startsWith('data.') ? rest.slice('data.'.length) : ''
        const blockErrors = (next.blocks[item.key] ??= {})
        blockErrors[key] ??= key || !rest || rest === 'data' ? message : `${rest}: ${message}`
      } else if (path.startsWith('title') || path.startsWith('seo')) next.meta[path] = message
      else next.general.push(path && path !== 'blocks' ? `${path}: ${message}` : message)
    }
    setErrors(next)
    if (Object.keys(next.meta).length) setMetaOpen(true)
    const withErrors = Object.keys(next.blocks)
    if (withErrors.length) setOpen((prev) => new Set([...prev, ...withErrors]))
  }

  const saveDraft = async (): Promise<boolean> => {
    if (!perms.write) {
      toast('Anda tidak memiliki izin menyimpan perubahan.', 'error')
      return false
    }
    const at = items
    const snap = snapshot
    const res = await savePageDraftAction(page.id, {
      title: meta.title,
      seo: meta.seo,
      blocks: at.map((i) => i.block),
    })
    if (!res.ok) {
      applyErrors(res.fieldErrors, at)
      toast(res.error, 'error')
      return false
    }
    setErrors(noErrors)
    setBaseline(snap)
    return true
  }

  /** Replace the editor content (discard/restore); remounts the forms so rich-text editors reload. */
  const replaceContent = (value: EditorValue, saved: boolean) => {
    const nextKey = formKey + 1
    const nextMeta = toMeta(value)
    const nextItems = toItems(value.blocks, `r${nextKey}-`)
    setMeta(nextMeta)
    setItems(nextItems)
    setFormKey(nextKey)
    setOpen(new Set())
    setErrors(noErrors)
    if (saved) setBaseline(serialize(nextMeta, nextItems))
  }

  const onSave = () =>
    run('save', async () => {
      if (!(await saveDraft())) return
      toast('Draf tersimpan. Situs publik belum berubah sampai diterbitkan.')
      router.refresh()
    })

  const onPreview = () => {
    // Open the tab synchronously (popup blockers), then point it at the signed preview link.
    const win = window.open('', '_blank')
    run('preview', async () => {
      // Read-only users preview the saved draft; their local edits are not saved.
      if (dirty && perms.write && !(await saveDraft())) return void win?.close()
      const res = await pagePreviewUrlAction(page.id)
      if (!res.ok) {
        win?.close()
        return void toast(res.error, 'error')
      }
      if (win) {
        win.opener = null
        win.location.href = res.data
      } else window.open(res.data, '_blank', 'noopener')
      if (dirty && perms.write) router.refresh()
    })
  }

  const onPublish = () =>
    run('publish', async () => {
      if (dirty && !(await saveDraft())) return
      const res = await publishPageAction(page.id)
      if (!res.ok) return void toast(res.error, 'error')
      toast(
        res.revalidated === false
          ? 'Diterbitkan, tetapi cache situs publik gagal diperbarui — perubahan bisa butuh beberapa menit untuk tampil.'
          : 'Diterbitkan — situs publik sudah diperbarui.',
        res.revalidated === false ? 'info' : 'success',
      )
      router.refresh()
    })

  const onSchedule = (iso: string) =>
    run('schedule', async () => {
      if (dirty && !(await saveDraft())) return
      const res = await schedulePageAction(page.id, iso)
      if (!res.ok) return void toast(res.fieldErrors?.publishAt ?? res.error, 'error')
      toast(`Dijadwalkan terbit ${formatDateTime(iso)} WIB.`)
      setDialog(null)
      router.refresh()
    })

  const onCancelSchedule = () =>
    run('unschedule', async () => {
      const res = await cancelPageScheduleAction(page.id)
      if (!res.ok) return void toast(res.error, 'error')
      toast('Jadwal penerbitan dibatalkan.')
      setDialog(null)
      router.refresh()
    })

  const onDiscard = () => {
    if (
      !window.confirm(
        'Buang semua perubahan draf (termasuk yang belum disimpan)? Editor akan kembali ke versi yang sedang terbit.',
      )
    )
      return
    run('discard', async () => {
      const res = await discardPageDraftAction(page.id)
      if (!res.ok) return void toast(res.error, 'error')
      replaceContent(res.data, true)
      toast('Draf dibuang.')
      router.refresh()
    })
  }

  const onUnpublish = () => {
    if (
      !window.confirm(
        'Tarik halaman ini dari situs publik? Pengunjung akan melihat halaman tidak ditemukan sampai diterbitkan lagi.',
      )
    )
      return
    run('unpublish', async () => {
      const res = await unpublishPageAction(page.id)
      if (!res.ok) return void toast(res.error, 'error')
      toast('Halaman ditarik dari situs.')
      router.refresh()
    })
  }

  const onDelete = () => {
    if (!window.confirm('Hapus halaman ini secara permanen? Tindakan ini tidak dapat dibatalkan.'))
      return
    run('delete', async () => {
      const res = await deletePageAction(page.id)
      if (!res.ok) return void toast(res.error, 'error')
      setBaseline(snapshot)
      toast('Halaman dihapus.')
      router.replace('/pages')
    })
  }

  const openSchedule = () => {
    setScheduleInitial(defaultScheduleValue(page.publishAt))
    setDialog('schedule')
  }

  const openHistory = () => {
    setDialog('history')
    setRevisions(null)
    start(async () => {
      const res = await listPageRevisionsAction(page.id)
      if (res.ok) setRevisions(res.data)
      else {
        setRevisions([])
        toast(res.error, 'error')
      }
    })
  }

  const onRestore = (revisionId: string) => {
    if (
      dirty &&
      !window.confirm('Perubahan yang belum disimpan akan diganti oleh revisi ini. Lanjutkan?')
    )
      return
    setRestoring(revisionId)
    start(async () => {
      const res = await getPageRevisionAction(page.id, revisionId)
      setRestoring(null)
      if (!res.ok) return void toast(res.error, 'error')
      replaceContent(res.data, false)
      setDialog(null)
      toast('Revisi dimuat ke editor. Simpan draf atau terbitkan untuk menerapkannya.', 'info')
    })
  }

  const addBlock = (type: BlockType) => {
    const key = `n${++keySeq.current}`
    const id = uniqueBlockId(
      type,
      items.map((i) => i.block.id),
    )
    setItems([...items, { key, block: { id, type, data: newBlockData(blockSchemas[type]) } }])
    setOpen((prev) => new Set(prev).add(key))
    setDialog(null)
    requestAnimationFrame(() =>
      document
        .querySelector(`[data-block-id="${id}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    )
  }

  const duplicateBlock = (index: number) => {
    const source = items[index]
    if (!source) return
    const key = `n${++keySeq.current}`
    const block = {
      ...structuredClone(source.block),
      id: uniqueBlockId(
        source.block.id,
        items.map((i) => i.block.id),
      ),
    }
    setItems([...items.slice(0, index + 1), { key, block }, ...items.slice(index + 1)])
    setOpen((prev) => new Set(prev).add(key))
  }

  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const metaErrorCount = Object.keys(errors.meta).length
  const seoTitle = idText((meta.seo as { title?: unknown }).title)

  return (
    <div className="flex flex-col gap-6">
      <div className="z-20 -mt-2 md:sticky md:top-16 -mx-4 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            <PageStatusPills
              status={page.status}
              hasDraft={page.hasDraft}
              publishAt={page.publishAt}
            />
            {dirty ? (
              <Pill tone="warning">
                <span className="size-1.5 rounded-full bg-current" aria-hidden /> Belum disimpan
              </Pill>
            ) : (
              <span className="text-xs text-subtle">Semua perubahan tersimpan</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={openHistory}>
              <History aria-hidden /> Riwayat
            </Button>
            {live ? (
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                <ExternalLink aria-hidden /> Lihat di situs
              </a>
            ) : null}
            <Button variant="secondary" size="sm" onClick={onPreview} disabled={pending}>
              {icon('preview', <Eye aria-hidden />)} Pratinjau
            </Button>
            {perms.write && page.hasDraft ? (
              <Button variant="ghost" size="sm" onClick={onDiscard} disabled={pending}>
                {icon('discard', <Undo2 aria-hidden />)} Buang draf
              </Button>
            ) : null}
            {perms.publish ? (
              <Button variant="secondary" size="sm" onClick={openSchedule} disabled={pending}>
                <CalendarClock aria-hidden /> {page.publishAt ? 'Jadwal' : 'Jadwalkan'}
              </Button>
            ) : null}
            {perms.write ? (
              <Button variant="secondary" size="sm" onClick={onSave} disabled={pending || !dirty}>
                {icon('save', <Save aria-hidden />)} Simpan draf
              </Button>
            ) : null}
            {perms.publish ? (
              <Button
                size="sm"
                onClick={onPublish}
                disabled={pending || (live && !dirty && !page.hasDraft)}
              >
                {icon('publish', <Send aria-hidden />)} Terbitkan
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <Card className={cn(metaErrorCount && 'border-danger/60')}>
        <button
          type="button"
          onClick={() => setMetaOpen((o) => !o)}
          aria-expanded={metaOpen}
          aria-controls="page-meta"
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        >
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-2 text-base font-semibold text-fg">
              Judul & SEO
              {metaErrorCount ? (
                <span className="inline-flex items-center gap-1 text-xs font-normal text-danger">
                  <CircleAlert className="size-3.5" aria-hidden /> {metaErrorCount} kesalahan
                </span>
              ) : null}
            </span>
            <span className="truncate text-sm text-muted">
              {idText(meta.title) || '—'}
              {seoTitle ? ` · Judul SEO: ${seoTitle}` : ''}
            </span>
          </span>
          <ChevronDown
            className={cn(
              'size-5 shrink-0 text-subtle transition-transform',
              metaOpen && 'rotate-180',
            )}
            aria-hidden
          />
        </button>
        {metaOpen ? (
          <div id="page-meta" className="border-t border-line p-5">
            <fieldset disabled={!editable} className="contents">
              <SchemaForm
                key={formKey}
                schema={metaSchema}
                value={meta}
                onChange={(v) => setMeta(v as Meta)}
                context={{ errors: errors.meta }}
              />
            </fieldset>
          </div>
        ) : null}
      </Card>

      <section className="flex flex-col gap-3" aria-labelledby="blocks-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="blocks-heading" className="text-base font-semibold text-fg">
              Blok konten
            </h2>
            <p className="text-sm text-muted">
              {items.length} blok
              {editable ? ' · seret pegangan atau gunakan tombol panah untuk mengubah urutan' : ''}
            </p>
          </div>
          {items.length ? (
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(new Set(items.map((i) => i.key)))}
              >
                Buka semua
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setOpen(new Set())}>
                Tutup semua
              </Button>
            </div>
          ) : null}
        </div>
        {errors.general.length ? (
          <ul
            role="alert"
            className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {errors.general.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        ) : null}
        {items.length ? (
          <BlockList
            items={items}
            onItemsChange={setItems}
            open={open}
            onToggle={toggle}
            schemas={blockSchemas}
            services={services}
            errors={errors.blocks}
            editable={editable}
            formKey={formKey}
            onDuplicate={duplicateBlock}
          />
        ) : (
          <EmptyState
            title="Belum ada blok"
            description={
              editable ? 'Tambahkan blok pertama untuk mulai menyusun halaman.' : undefined
            }
          />
        )}
        {editable ? (
          <button
            type="button"
            onClick={() => setDialog('add')}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-line-strong px-4 py-4 text-sm font-medium text-muted transition-colors hover:border-primary hover:text-fg"
          >
            <Plus className="size-4" aria-hidden /> Tambah blok
          </button>
        ) : null}
      </section>

      {page.slug !== 'home' && ((perms.publish && live) || perms.remove) ? (
        <Card>
          <CardHeader
            title="Tindakan lain"
            description="Menarik halaman membuatnya tidak tampil di situs; menghapus tidak dapat dibatalkan."
          />
          <div className="flex flex-wrap gap-2 p-5">
            {perms.publish && live ? (
              <Button variant="secondary" size="sm" onClick={onUnpublish} disabled={pending}>
                {icon('unpublish', <EyeOff aria-hidden />)} Tarik dari situs
              </Button>
            ) : null}
            {perms.remove ? (
              <Button variant="danger" size="sm" onClick={onDelete} disabled={pending}>
                {icon('delete', <Trash2 aria-hidden />)} Hapus halaman
              </Button>
            ) : null}
          </div>
        </Card>
      ) : null}

      <AddBlockDialog open={dialog === 'add'} onClose={() => setDialog(null)} onPick={addBlock} />
      <ScheduleDialog
        open={dialog === 'schedule'}
        onClose={() => setDialog(null)}
        initial={scheduleInitial}
        current={page.publishAt}
        pending={pending}
        note={
          dirty
            ? 'Perubahan yang belum disimpan akan disimpan sebagai draf terlebih dahulu. Pada waktunya, draf terbaru akan diterbitkan otomatis.'
            : 'Pada waktunya, draf terbaru akan diterbitkan otomatis.'
        }
        onSchedule={onSchedule}
        onCancelSchedule={onCancelSchedule}
      />
      <RevisionsDialog
        open={dialog === 'history'}
        onClose={() => setDialog(null)}
        revisions={revisions}
        loading={revisions === null}
        restoring={restoring}
        canRestore={editable}
        onRestore={onRestore}
      />
    </div>
  )
}
