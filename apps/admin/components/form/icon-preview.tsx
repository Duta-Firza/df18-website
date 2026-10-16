'use client'

import { Icon } from '@df18/ui/components/icon'
import type { IconName } from '@df18/content'

export function IconPreview({ name }: { name: string }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-2 text-primary">
      {name ? <Icon name={name as IconName} className="size-4" /> : null}
    </span>
  )
}
