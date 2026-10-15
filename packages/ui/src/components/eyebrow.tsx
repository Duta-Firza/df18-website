import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

/** Monospace kicker shown above headings, e.g. "// SECURING YOUR DIGITAL FUTURE". */
export function Eyebrow({ className, children, ...props }: ComponentProps<'p'>) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.18em] text-primary uppercase',
        className,
      )}
      {...props}
    >
      <span aria-hidden className="text-subtle">
        {'//'}
      </span>
      {children}
    </p>
  )
}

/** Small pill label. */
export function Badge({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-2/70 px-2.5 py-1 font-mono text-[11px] font-medium tracking-wider text-muted uppercase',
        className,
      )}
      {...props}
    />
  )
}

/** Pulsing status dot. */
export function StatusDot({
  className,
  tone = 'success',
}: {
  className?: string
  tone?: 'success' | 'primary' | 'danger'
}) {
  const color = { success: 'bg-success', primary: 'bg-primary', danger: 'bg-danger' }[tone]
  return (
    <span aria-hidden className={cn('relative inline-flex size-2', className)}>
      <span className={cn('absolute inset-0 rounded-full motion-safe:animate-pulse-ring', color)} />
      <span className={cn('relative size-2 rounded-full', color)} />
    </span>
  )
}
