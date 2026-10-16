'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/components/ui/toast'

export function CopyButton({ value, label, message }: { value: string; label: string; message: string }) {
  const [done, setDone] = useState(false)
  const toast = useToast()
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setDone(true)
          toast(message)
          setTimeout(() => setDone(false), 1500)
        } catch {
          toast('Gagal menyalin ke clipboard.', 'error')
        }
      }}
      className="inline-flex size-6 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg"
    >
      {done ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
    </button>
  )
}
