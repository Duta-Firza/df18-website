'use client'

import { Button } from '@df18/ui/components/button'
import { Link2Off, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { revokeAccessLinksAction } from '@/lib/actions/tickets'

export function RevokeLinksButton({ ticketId, trackingId }: { ticketId: string; trackingId: string }) {
  const [open, setOpen] = useState(false)
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)} className="w-full">
        <Link2Off aria-hidden /> Cabut tautan akses pelanggan
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Cabut tautan akses?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              variant="danger"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const res = await revokeAccessLinksAction(ticketId)
                  if (!res.ok) return toast(res.error, 'error')
                  toast(res.message ?? 'Tautan dicabut.')
                  setOpen(false)
                  router.refresh()
                })
              }
            >
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Link2Off aria-hidden />} Cabut tautan
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3 text-sm text-muted">
          <p>
            Semua tautan tiket yang pernah dikirim lewat email untuk <span className="font-mono text-fg">{trackingId}</span> langsung tidak berlaku. Gunakan ini bila email
            pelanggan diteruskan ke orang yang salah.
          </p>
          <p>Pelanggan dengan akun terdaftar tetap bisa membuka tiket dari akunnya. Tamu dapat meminta tautan baru dengan ID pelacakan dan email mereka.</p>
        </div>
      </Dialog>
    </>
  )
}
