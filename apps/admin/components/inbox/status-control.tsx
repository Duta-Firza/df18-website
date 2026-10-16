'use client'

import type { InquiryStatus } from '@df18/db/admin'
import { cn } from '@df18/ui/lib/cn'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Card } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { setInquiryStatusAction } from '@/lib/actions/inbox'
import { statuses, statusLabel } from './status'

export function InquiryStatusControl({ id, status }: { id: string; status: InquiryStatus }) {
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  return (
    <Card className="flex flex-col gap-3 p-5">
      <p className="text-sm font-medium">Ubah status</p>
      <div className="grid grid-cols-2 gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            type="button"
            disabled={pending || s === status}
            onClick={() =>
              start(async () => {
                const res = await setInquiryStatusAction(id, s)
                if (!res.ok) return toast(res.error, 'error')
                toast(`Status diubah menjadi ${statusLabel[s]}.`)
                router.refresh()
              })
            }
            className={cn('rounded-lg border px-3 py-2 text-sm', s === status ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:text-fg disabled:opacity-50')}
          >
            {statusLabel[s]}
          </button>
        ))}
      </div>
    </Card>
  )
}
