'use client'

import { Button } from '@df18/ui/components/button'
import { ImagePlus } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Dialog } from '@/components/ui/dialog'
import { MediaGrid, MediaToolbar, UploadZone, useMediaList } from './media-browser'
import type { MediaItem } from './types'

/** What a form receives when the editor picks a file. */
export type PickedMedia = {
  url: string
  width?: number
  height?: number
  alt?: { id: string; en?: string }
}

const toPicked = (item: MediaItem): PickedMedia => ({
  url: item.url,
  width: item.width,
  height: item.height,
  alt: { id: item.alt.id, en: item.alt.en },
})

/**
 * "Pilih" button that opens the media library in a dialog (search, filter, upload) and returns the
 * chosen file. `accept="image"` limits the list and uploads to images.
 */
export function MediaPickerButton({
  onSelect,
  accept = 'any',
}: {
  onSelect: (media: PickedMedia) => void
  accept?: 'image' | 'any'
}) {
  const [open, setOpen] = useState(false)
  const list = useMediaList(null, accept === 'image' ? 'image' : 'all')

  const openDialog = () => {
    setOpen(true)
    void list.load()
  }
  const pick = (item: MediaItem) => {
    if (accept === 'image' && item.kind !== 'image') return
    onSelect(toPicked(item))
    setOpen(false)
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="h-auto self-stretch"
        onClick={openDialog}
        aria-haspopup="dialog"
      >
        <ImagePlus aria-hidden /> Pilih
      </Button>
      {/* Portal: the picker is used inside forms; a nested <form>/inputs must not submit the outer form. */}
      {open
        ? createPortal(
            <Dialog
              open={open}
              onClose={() => setOpen(false)}
              title={accept === 'image' ? 'Pilih gambar' : 'Pilih media'}
              size="xl"
            >
              <div className="flex flex-col gap-4">
                <UploadZone accept={accept} onUploaded={(item) => list.upsert(item)} />
                <MediaToolbar list={list} lockFilter={accept === 'image'} />
                <p className="text-xs text-subtle">Klik file untuk memilihnya.</p>
                <MediaGrid list={list} onOpen={pick} emptyHint="Unggah file di atas untuk mulai." />
              </div>
            </Dialog>,
            document.body,
          )
        : null}
    </>
  )
}
