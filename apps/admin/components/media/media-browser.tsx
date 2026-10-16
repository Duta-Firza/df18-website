'use client'

/* eslint-disable @next/next/no-img-element -- admin thumbnails of uploads; the admin has no image optimizer */

import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import {
  CheckCircle2,
  CopyCheck,
  FileText,
  Loader2,
  Search,
  TriangleAlert,
  Upload,
  X,
} from 'lucide-react'
import { useCallback, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { EmptyState } from '@/components/ui/card'
import { Input } from '@/components/ui/field'
import { Tabs } from '@/components/ui/tabs'
import { listMediaAction } from '@/lib/actions/media'
import {
  ACCEPT_ANY,
  ACCEPT_IMAGES,
  formatBytes,
  typeLabel,
  type MediaFilter,
  type MediaItem,
  type MediaPage,
} from './types'
import { uploadMedia } from './upload'

const mergeUnique = (a: MediaItem[], b: MediaItem[]) => {
  const seen = new Set(a.map((m) => m.id))
  return [...a, ...b.filter((m) => !seen.has(m.id))]
}

/** Library list state: search (debounced), type filter, "load more", and local updates after edits. */
export function useMediaList(initial: MediaPage | null, initialFilter: MediaFilter = 'all') {
  const [data, setData] = useState<MediaPage | null>(initial)
  const [query, setQuery] = useState('')
  const [filter, setFilterState] = useState<MediaFilter>(initialFilter)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const seq = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const fetchPage = useCallback(async (opts: { q: string; filter: MediaFilter; page: number }) => {
    const id = ++seq.current
    setLoading(true)
    try {
      const res = await listMediaAction(opts)
      if (id !== seq.current) return
      if (!res.ok) return setError(res.error)
      setError(null)
      setData((prev) =>
        opts.page > 1 && prev
          ? { ...res.data, items: mergeUnique(prev.items, res.data.items) }
          : res.data,
      )
    } catch {
      if (id === seq.current) setError('Gagal memuat media. Periksa koneksi lalu coba lagi.')
    } finally {
      if (id === seq.current) setLoading(false)
    }
  }, [])

  const matches = useCallback(
    (item: MediaItem) =>
      (filter === 'all' || item.kind === filter) &&
      (!query.trim() || item.filename.toLowerCase().includes(query.trim().toLowerCase())),
    [filter, query],
  )

  return {
    data,
    query,
    filter,
    loading,
    error,
    /** First load (e.g. when the picker opens). */
    load: () => fetchPage({ q: query, filter, page: 1 }),
    search(value: string) {
      setQuery(value)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => fetchPage({ q: value, filter, page: 1 }), 300)
    },
    setFilter(next: MediaFilter) {
      setFilterState(next)
      clearTimeout(timer.current)
      void fetchPage({ q: query, filter: next, page: 1 })
    },
    loadMore() {
      if (data?.hasMore && !loading) void fetchPage({ q: query, filter, page: data.page + 1 })
    },
    /** Add a fresh upload (or move a duplicate) to the top, if it matches the current view. */
    upsert(item: MediaItem, { prepend = true } = {}) {
      setData((prev) => {
        if (!prev) return prev
        const exists = prev.items.some((m) => m.id === item.id)
        if (exists) return { ...prev, items: prev.items.map((m) => (m.id === item.id ? item : m)) }
        if (!prepend || !matches(item)) return prev
        return { ...prev, items: [item, ...prev.items], total: prev.total + 1 }
      })
    },
    remove(id: string) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.filter((m) => m.id !== id),
              total: Math.max(prev.total - 1, 0),
            }
          : prev,
      )
    },
  }
}

export type MediaList = ReturnType<typeof useMediaList>

export function MediaToolbar({
  list,
  lockFilter,
  actions,
}: {
  list: MediaList
  lockFilter?: boolean
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-56 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle"
          aria-hidden
        />
        <Input
          type="search"
          value={list.query}
          onChange={(e) => list.search(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault()
          }}
          placeholder="Cari nama file…"
          aria-label="Cari media berdasarkan nama file"
          className="pl-9"
        />
      </div>
      {lockFilter ? null : (
        <Tabs<MediaFilter>
          value={list.filter}
          onChange={list.setFilter}
          items={[
            { value: 'all', label: 'Semua' },
            { value: 'image', label: 'Gambar' },
            { value: 'document', label: 'Dokumen' },
          ]}
        />
      )}
      {list.loading ? (
        <Loader2 className="size-4 animate-spin text-subtle" aria-label="Memuat" />
      ) : null}
      {actions}
    </div>
  )
}

type Job = {
  id: number
  name: string
  progress: number
  status: 'uploading' | 'done' | 'duplicate' | 'error'
  error?: string
}

const isImageFile = (file: File) =>
  file.type.startsWith('image/') || /\.(jpe?g|png|webp|avif|gif|svg)$/i.test(file.name)

/** Drag-and-drop + button upload of several files at once, with per-file progress and errors. */
export function UploadZone({
  accept = 'any',
  onUploaded,
  className,
}: {
  accept?: 'image' | 'any'
  onUploaded: (item: MediaItem, duplicate: boolean) => void
  className?: string
}) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)

  const update = (id: number, patch: Partial<Job>) =>
    setJobs((all) => all.map((j) => (j.id === id ? { ...j, ...patch } : j)))

  const start = async (files: File[]) => {
    if (!files.length) return
    const queued = files.map((file) => ({ file, id: ++nextId.current }))
    setJobs((all) => [
      ...queued.map(({ file, id }) => ({
        id,
        name: file.name,
        progress: 0,
        status: 'uploading' as const,
      })),
      ...all.filter((j) => j.status !== 'done' && j.status !== 'duplicate'),
    ])
    // Three uploads at a time.
    let cursor = 0
    const worker = async () => {
      while (cursor < queued.length) {
        const { file, id } = queued[cursor++]!
        if (accept === 'image' && !isImageFile(file)) {
          update(id, { status: 'error', error: 'Hanya file gambar yang dapat dipilih di sini.' })
          continue
        }
        const res = await uploadMedia(file, { onProgress: (p) => update(id, { progress: p }) })
        if (res.ok) {
          update(id, { status: res.duplicate ? 'duplicate' : 'done', progress: 1 })
          onUploaded(res.media, res.duplicate)
        } else update(id, { status: 'error', error: res.error })
      }
    }
    await Promise.all([worker(), worker(), worker()])
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    void start(Array.from(e.dataTransfer.files))
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'copy'
          setDragging(true)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
        }}
        onDrop={onDrop}
        data-dragging={dragging || undefined}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 py-6 text-center transition-colors',
          dragging ? 'border-primary bg-primary/10' : 'border-line-strong bg-surface',
        )}
      >
        <Upload className={cn('size-5', dragging ? 'text-primary' : 'text-subtle')} aria-hidden />
        <p className="text-sm text-fg">
          Tarik & lepas file ke sini, atau{' '}
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            pilih dari perangkat
          </button>
        </p>
        <p className="text-xs text-subtle">
          {accept === 'image'
            ? 'JPG, PNG, WebP, AVIF, GIF, atau SVG'
            : 'JPG, PNG, WebP, AVIF, GIF, SVG, atau PDF'}{' '}
          · maks. 10 MB per file
        </p>
        <input
          ref={input}
          type="file"
          multiple
          accept={accept === 'image' ? ACCEPT_IMAGES : ACCEPT_ANY}
          className="sr-only"
          tabIndex={-1}
          aria-label="Pilih file untuk diunggah"
          onChange={(e) => {
            void start(Array.from(e.target.files ?? []))
            e.target.value = ''
          }}
        />
      </div>
      {jobs.length ? (
        <ul className="flex flex-col gap-1.5" aria-label="Status unggahan">
          {jobs.map((job) => (
            <li
              key={job.id}
              className={cn(
                'flex items-center gap-3 rounded-lg border px-3 py-2 text-sm',
                job.status === 'error' ? 'border-danger/40 bg-danger/5' : 'border-line bg-surface',
              )}
            >
              {job.status === 'uploading' ? (
                <Loader2 className="size-4 shrink-0 animate-spin text-primary" aria-hidden />
              ) : job.status === 'error' ? (
                <TriangleAlert className="size-4 shrink-0 text-danger" aria-hidden />
              ) : job.status === 'duplicate' ? (
                <CopyCheck className="size-4 shrink-0 text-power" aria-hidden />
              ) : (
                <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-fg">{job.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-subtle">
                    {job.status === 'uploading'
                      ? `${Math.round(job.progress * 100)}%`
                      : job.status === 'done'
                        ? 'Terunggah'
                        : job.status === 'duplicate'
                          ? 'Sudah ada di pustaka'
                          : 'Gagal'}
                  </span>
                </div>
                {job.status === 'uploading' ? (
                  <div
                    className="h-1 overflow-hidden rounded-full bg-surface-2"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(job.progress * 100)}
                    aria-label={`Mengunggah ${job.name}`}
                  >
                    <div
                      className="h-full bg-primary transition-[width]"
                      style={{ width: `${Math.round(job.progress * 100)}%` }}
                    />
                  </div>
                ) : null}
                {job.error ? (
                  <p role="alert" className="text-xs text-danger">
                    {job.error}
                  </p>
                ) : null}
              </div>
              {job.status !== 'uploading' ? (
                <button
                  type="button"
                  onClick={() => setJobs((all) => all.filter((j) => j.id !== job.id))}
                  aria-label="Tutup"
                  className="text-subtle hover:text-fg"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

/** Vector art scales to the tile; raster images are never upscaled (small logos stay crisp). */
export function MediaThumb({ item, className }: { item: MediaItem; className?: string }) {
  return item.kind === 'image' ? (
    <img
      src={item.url}
      alt={item.alt.id || ''}
      loading="lazy"
      decoding="async"
      className={cn(
        item.mime === 'image/svg+xml' ? 'size-full' : 'max-h-full max-w-full',
        'object-contain',
        className,
      )}
    />
  ) : (
    <span
      className={cn(
        'flex size-full flex-col items-center justify-center gap-2 text-subtle',
        className,
      )}
    >
      <FileText className="size-10" aria-hidden />
      <span className="font-mono text-[11px] tracking-wider uppercase">{typeLabel(item.mime)}</span>
    </span>
  )
}

/** Thumbnail grid. `selectedId` highlights the active tile. */
export function MediaGrid({
  list,
  onOpen,
  selectedId,
  emptyHint,
}: {
  list: MediaList
  onOpen: (item: MediaItem) => void
  selectedId?: string | null
  emptyHint?: string
}) {
  const { data, error, loading } = list
  if (error) {
    return (
      <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
        {error}
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex justify-center py-14 text-subtle">
        <Loader2 className="size-5 animate-spin" aria-label="Memuat media" />
      </div>
    )
  }
  if (!data.items.length) {
    return (
      <EmptyState
        title={
          list.query || list.filter !== 'all' ? 'Tidak ada media yang cocok.' : 'Belum ada media.'
        }
        description={
          list.query || list.filter !== 'all' ? 'Coba kata kunci atau filter lain.' : emptyHint
        }
      />
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <ul
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"
        aria-label="Daftar media"
      >
        {data.items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onOpen(item)}
              aria-pressed={selectedId === item.id ? true : undefined}
              className={cn(
                'group flex w-full flex-col overflow-hidden rounded-xl border bg-surface text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary',
                selectedId === item.id
                  ? 'border-primary ring-2 ring-primary/40'
                  : 'border-line hover:border-line-strong',
              )}
            >
              <span
                className={cn(
                  'flex aspect-square w-full items-center justify-center overflow-hidden p-3',
                  item.kind === 'image' ? 'bg-plate' : 'bg-surface-2',
                )}
              >
                <MediaThumb item={item} />
              </span>
              <span className="flex flex-col gap-0.5 border-t border-line px-3 py-2">
                <span className="truncate text-xs font-medium text-fg" title={item.filename}>
                  {item.filename}
                </span>
                <span className="truncate font-mono text-[10px] text-subtle">
                  {typeLabel(item.mime)} · {formatBytes(item.size)}
                  {item.width && item.height ? ` · ${item.width}×${item.height}` : ''}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-2">
        <p className="text-xs text-subtle">
          Menampilkan {data.items.length} dari {data.total} file
        </p>
        {data.hasMore ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={list.loadMore}
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Muat lebih banyak
          </Button>
        ) : null}
      </div>
    </div>
  )
}
