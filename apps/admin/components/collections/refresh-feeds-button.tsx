'use client'

import { Button } from '@df18/ui/components/button'
import { Loader2, RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { useToast } from '@/components/ui/toast'
import { refreshFeedsAction } from '@/lib/actions/collections'

export function RefreshFeedsButton() {
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await refreshFeedsAction()
          if (!res.ok) return toast(res.error, 'error')
          toast(res.message ?? 'Selesai.', res.data.some((r) => r.status === 'error') ? 'info' : 'success')
          router.refresh()
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : <RefreshCw aria-hidden />}
      Ambil sekarang
    </Button>
  )
}
