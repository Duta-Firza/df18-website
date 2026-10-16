'use client'

import { useState } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { MediaGrid, MediaToolbar, UploadZone, useMediaList } from './media-browser'
import { MediaDetails } from './media-details'
import type { MediaItem, MediaPage } from './types'

/** The /media page: upload, search/filter, grid, and a detail dialog per file. */
export function MediaLibrary({
  initial,
  canWrite,
  canDelete,
}: {
  initial: MediaPage
  canWrite: boolean
  canDelete: boolean
}) {
  const list = useMediaList(initial)
  const [selected, setSelected] = useState<MediaItem | null>(null)
  const toast = useToast()

  return (
    <div className="flex flex-col gap-5">
      {canWrite ? (
        <UploadZone
          onUploaded={(item, duplicate) => {
            list.upsert(item)
            if (duplicate)
              toast(
                `"${item.filename}" sudah ada di pustaka — file yang sama dipakai ulang.`,
                'info',
              )
          }}
        />
      ) : null}
      <MediaToolbar list={list} />
      <MediaGrid
        list={list}
        onOpen={setSelected}
        selectedId={selected?.id}
        emptyHint="Unggah gambar atau dokumen untuk dipakai di halaman dan artikel."
      />
      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Detail media"
        size="lg"
      >
        {selected ? (
          <MediaDetails
            key={selected.id}
            item={selected}
            canWrite={canWrite}
            canDelete={canDelete}
            onChange={(item) => {
              list.upsert(item, { prepend: false })
              setSelected(item)
            }}
            onDeleted={(id) => {
              list.remove(id)
              setSelected(null)
            }}
          />
        ) : null}
      </Dialog>
    </div>
  )
}
