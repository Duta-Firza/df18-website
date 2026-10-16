'use client'

import { cn } from '@df18/ui/lib/cn'
import type { ReactNode } from 'react'

export function Tabs<T extends string>({
  value,
  onChange,
  items,
  className,
}: {
  value: T
  onChange: (value: T) => void
  items: { value: T; label: ReactNode }[]
  className?: string
}) {
  return (
    <div role="tablist" className={cn('inline-flex rounded-lg border border-line bg-bg p-0.5', className)}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={cn(
            'rounded-md px-3 py-1 text-xs font-medium transition-colors',
            value === item.value ? 'bg-surface-2 text-fg' : 'text-subtle hover:text-fg',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
