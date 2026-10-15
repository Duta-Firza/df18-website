'use client'

import { cn } from '@df18/ui/lib/cn'
import { Moon, Sun } from 'lucide-react'
import { useTranslations } from 'next-intl'

/** Flips data-theme on <html> and remembers the choice. Icons swap via CSS, so SSR markup is stable. */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations('theme')
  const toggle = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'light' ? 'dark' : 'light'
    root.dataset.theme = next
    try {
      localStorage.setItem('df18-theme', next)
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this page view.
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t('toggle')}
      title={t('toggle')}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-fg',
        className,
      )}
    >
      <Sun className="hidden size-4 dark:block" aria-hidden />
      <Moon className="size-4 dark:hidden" aria-hidden />
    </button>
  )
}
