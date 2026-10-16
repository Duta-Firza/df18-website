'use client'

import { cn } from '@df18/ui/lib/cn'
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type Tone = 'success' | 'error' | 'info'
type Toast = { id: number; tone: Tone; message: string }

const Context = createContext<(message: string, tone?: Tone) => void>(() => undefined)

/** Minimal toast system (no third-party styles injected, CSP-friendly). */
export function Toaster({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((message: string, tone: Tone = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, tone, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === 'error' ? 8000 : 4000)
  }, [])
  return (
    <Context value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => {
          const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? TriangleAlert : Info
          return (
            <div
              key={t.id}
              role={t.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-xl border bg-elevated p-4 text-sm shadow-2xl',
                t.tone === 'success' && 'border-success/40',
                t.tone === 'error' && 'border-danger/50',
                t.tone === 'info' && 'border-primary/40',
              )}
            >
              <Icon className={cn('mt-0.5 size-4 shrink-0', t.tone === 'success' ? 'text-success' : t.tone === 'error' ? 'text-danger' : 'text-primary')} aria-hidden />
              <p className="flex-1 text-fg">{t.message}</p>
              <button type="button" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))} aria-label="Tutup" className="text-subtle hover:text-fg">
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </Context>
  )
}

export const useToast = () => useContext(Context)
