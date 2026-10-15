import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '../lib/cn'

const variants = cva(
  'group/btn relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-fg shadow-[0_0_0_1px_rgb(var(--glow)/0.4),0_8px_28px_-8px_rgb(var(--glow)/0.7)] hover:bg-primary-hover hover:shadow-[0_0_0_1px_rgb(var(--glow)/0.6),0_10px_36px_-6px_rgb(var(--glow)/0.85)]',
        secondary:
          'border border-line-strong bg-surface/60 text-fg backdrop-blur hover:border-primary/60 hover:bg-surface-2',
        ghost: 'text-muted hover:bg-surface-2 hover:text-fg',
        link: 'text-primary underline-offset-4 hover:underline',
        danger:
          'bg-danger text-white shadow-[0_8px_28px_-10px_var(--danger)] hover:brightness-110 dark:text-[#1f0703]',
      },
      size: {
        sm: 'h-9 rounded-lg px-3.5 text-sm',
        md: 'h-11 rounded-xl px-5 text-sm',
        lg: 'h-13 rounded-xl px-7 text-base',
        icon: 'size-10 rounded-xl',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export type ButtonVariants = VariantProps<typeof variants>

/** Button classes, merged with tailwind-merge so callers can override e.g. `display`. */
export function buttonVariants({
  className,
  ...props
}: ButtonVariants & { className?: string } = {}) {
  return cn(variants(props), className)
}

export function Button({
  className,
  variant,
  size,
  type = 'button',
  ...props
}: ComponentProps<'button'> & ButtonVariants) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
}
