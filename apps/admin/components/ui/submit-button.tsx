'use client'

import { Button, type ButtonVariants } from '@df18/ui/components/button'
import { Loader2 } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useFormStatus } from 'react-dom'

export function SubmitButton({ children, pendingLabel, ...props }: ComponentProps<'button'> & ButtonVariants & { pendingLabel?: string }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending || props.disabled} {...props}>
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  )
}
