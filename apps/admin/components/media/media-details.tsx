'use client'

import { Button } from '@df18/ui/components/button'
import { Check, Copy, ExternalLink, Loader2, Save, Trash2, TriangleAlert } from 'lucide-react'
import { useRef, useState, useTransition } from 'react'
import { Field, Input } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { deleteMediaAction, updateMediaAction } from '@/lib/actions/media'
import { formatDateTime } from '@/lib/format'
import { MediaThumb } from './media-browser'
import { formatBytes, typeLabel, type MediaItem } from './types'

function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      input.current?.select()
      document.execCommand('copy')
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="flex gap-2">
      <Input
        ref={input}
        readOnly
        value={value}
        aria-label={label}
        className="font-mono text-xs"
        onFocus={(e) => e.currentTarget.select()}
      />
      <Button type="button" variant="secondary" size="sm" onClick={copy}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        {copied ? 'Tersalin' : 'Salin'}
      </Button>
    </div>
  )
}

/** Preview, file info, public URL, alt text (ID/EN) + folder editing, and delete. */
export function MediaDetails({
  item,
  canWrite,
  canDelete,
  onChange,
  onDeleted,
}: {
  item: MediaItem
  canWrite: boolean
  canDelete: boolean
  onChange: (item: MediaItem) => void
  onDeleted: (id: string) => void
}) {
  const [altId, setAltId] = useState(item.alt.id)
  const [altEn, setAltEn] = useState(item.alt.en)
  const [folder, setFolder] = useState(item.folder)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirming, setConfirming] = useState(false)
  const [pending, start] = useTransition()
  const toast = useToast()
  const dirty = altId !== item.alt.id || altEn !== item.alt.en || folder !== item.folder

  const save = () =>
    start(async () => {
      const res = await updateMediaAction(item.id, { alt: { id: altId, en: altEn }, folder })
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        toast(res.error, 'error')
        return
      }
      setErrors({})
      onChange(res.data)
      toast('Teks alternatif tersimpan.')
    })

  const remove = () =>
    start(async () => {
      const res = await deleteMediaAction(item.id)
      if (!res.ok) return toast(res.error, 'error')
      toast('Media dihapus.')
      onDeleted(item.id)
    })

  const isSvg = item.mime === 'image/svg+xml'
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <div
          className={`flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-line p-4 ${item.kind === 'image' ? 'bg-plate' : 'bg-surface-2'}`}
        >
          <MediaThumb item={item} />
        </div>
        <a
          href={item.url}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1.5 self-start text-sm text-primary hover:underline"
        >
          Buka file asli <ExternalLink className="size-3.5" aria-hidden />
        </a>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-subtle">Nama file</dt>
          <dd className="truncate text-fg" title={item.filename}>
            {item.filename}
          </dd>
          <dt className="text-subtle">Jenis</dt>
          <dd className="text-fg">{typeLabel(item.mime)}</dd>
          <dt className="text-subtle">Ukuran</dt>
          <dd className="text-fg">{formatBytes(item.size)}</dd>
          {item.width && item.height ? (
            <>
              <dt className="text-subtle">Dimensi</dt>
              <dd className="text-fg">
                {item.width} × {item.height} px{isSvg ? ' (vektor)' : ''}
              </dd>
            </>
          ) : null}
          <dt className="text-subtle">Diunggah</dt>
          <dd className="truncate text-fg">
            {formatDateTime(item.createdAt)}
            {item.uploadedBy?.email ? ` · ${item.uploadedBy.email}` : ''}
          </dd>
        </dl>

        <Field label="URL" hint="URL relatif tetap berlaku jika domain situs berubah.">
          <CopyField value={item.url} label="URL file" />
        </Field>

        {item.kind === 'image' ? (
          <div className="flex flex-col gap-3">
            <Field
              label="Teks alternatif (ID)"
              htmlFor="media-alt-id"
              error={errors['alt.id']}
              hint="Deskripsi singkat isi gambar untuk pembaca layar dan SEO."
            >
              <Input
                id="media-alt-id"
                value={altId}
                onChange={(e) => setAltId(e.target.value)}
                disabled={!canWrite}
                maxLength={300}
                placeholder="mis. Logo PT Contoh Sejahtera"
              />
            </Field>
            <Field label="Teks alternatif (EN)" htmlFor="media-alt-en" error={errors['alt.en']}>
              <Input
                id="media-alt-en"
                value={altEn}
                onChange={(e) => setAltEn(e.target.value)}
                disabled={!canWrite}
                maxLength={300}
                placeholder="e.g. PT Contoh Sejahtera logo"
              />
            </Field>
          </div>
        ) : null}
        <Field
          label="Folder"
          htmlFor="media-folder"
          error={errors.folder}
          hint="Huruf kecil, angka, dan tanda hubung."
        >
          <Input
            id="media-folder"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            disabled={!canWrite}
            maxLength={40}
            className="max-w-60"
          />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          {canWrite ? (
            <Button type="button" size="sm" onClick={save} disabled={pending || !dirty}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              Simpan
            </Button>
          ) : (
            <span />
          )}
          {canDelete && !confirming ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-danger hover:text-danger"
              onClick={() => setConfirming(true)}
              disabled={pending}
            >
              <Trash2 aria-hidden /> Hapus
            </Button>
          ) : null}
        </div>

        {confirming ? (
          <div
            role="alertdialog"
            aria-labelledby="media-delete-title"
            className="flex flex-col gap-3 rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm"
          >
            <p id="media-delete-title" className="flex items-center gap-2 font-medium text-fg">
              <TriangleAlert className="size-4 text-danger" aria-hidden /> Hapus file ini secara
              permanen?
            </p>
            <p className="text-muted">
              Pastikan file tidak dipakai di halaman, artikel, atau logo mana pun. Konten yang masih
              memakai URL ini akan menampilkan gambar/tautan rusak.
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="danger" size="sm" onClick={remove} disabled={pending}>
                {pending ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <Trash2 aria-hidden />
                )}
                Ya, hapus
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setConfirming(false)}
                disabled={pending}
              >
                Batal
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
