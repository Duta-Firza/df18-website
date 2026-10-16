'use client'

import type { BlockType } from '@df18/content/blocks'
import { Plus } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { blockMeta } from './block-meta'

/** Picker listing every block type with its Indonesian name and a one-line description. */
export function AddBlockDialog({
  open,
  onClose,
  onPick,
}: {
  open: boolean
  onClose: () => void
  onPick: (type: BlockType) => void
}) {
  return (
    <Dialog open={open} onClose={onClose} title="Tambah blok" size="lg">
      <ul className="grid gap-2 sm:grid-cols-2">
        {(Object.keys(blockMeta) as BlockType[]).map((type) => (
          <li key={type}>
            <button
              type="button"
              onClick={() => onPick(type)}
              className="group flex h-full w-full items-start gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:border-primary/60 hover:bg-surface-2"
            >
              <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Plus className="size-4" aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-fg">{blockMeta[type].label}</span>
                <span className="text-xs leading-relaxed text-muted">
                  {blockMeta[type].description}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  )
}
