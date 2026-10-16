'use client'

import { Button } from '@df18/ui/components/button'
import { History, Loader2 } from 'lucide-react'
import { Dialog } from '@/components/ui/dialog'
import { formatDateTime } from '@/lib/format'
import type { PageRevisionSummary } from '@/lib/actions/pages'

const noteLabels: Record<string, string> = {
  'before publish': 'Versi terbit sebelum diterbitkan ulang',
  deleted: 'Sebelum dihapus',
}

/** Revision history; restoring loads a snapshot into the editor as unsaved changes. */
export function RevisionsDialog({
  open,
  onClose,
  revisions,
  loading,
  restoring,
  canRestore,
  onRestore,
}: {
  open: boolean
  onClose: () => void
  revisions: PageRevisionSummary[] | null
  loading: boolean
  restoring: string | null
  canRestore: boolean
  onRestore: (id: string) => void
}) {
  return (
    <Dialog open={open} onClose={onClose} title="Riwayat revisi" size="lg">
      <p className="mb-4 text-sm text-muted">
        Versi terbit disimpan otomatis setiap kali halaman diterbitkan. Memulihkan revisi memuatnya
        ke editor sebagai perubahan yang belum disimpan — simpan draf atau terbitkan untuk
        menerapkannya.
      </p>
      {loading && !revisions ? (
        <p className="flex items-center gap-2 py-8 text-sm text-muted">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Memuat riwayat…
        </p>
      ) : revisions?.length ? (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {revisions.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <span className="flex min-w-0 items-start gap-3">
                <History className="mt-0.5 size-4 shrink-0 text-subtle" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-fg">{formatDateTime(r.at)}</span>
                  <span className="block truncate text-xs text-subtle">
                    {(r.note && noteLabels[r.note]) ?? r.note ?? 'Revisi'}
                    {r.email ? ` · ${r.email}` : ''}
                  </span>
                </span>
              </span>
              {canRestore ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onRestore(r.id)}
                  disabled={Boolean(restoring)}
                >
                  {restoring === r.id ? <Loader2 className="animate-spin" aria-hidden /> : null}
                  Pulihkan ke editor
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          Belum ada revisi. Revisi dibuat saat halaman diterbitkan.
        </p>
      )}
    </Dialog>
  )
}
