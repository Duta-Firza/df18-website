import { Logo } from '@df18/ui/components/logo'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden px-4 py-12">
      <div aria-hidden className="bg-hex-grid absolute inset-0 -z-10 opacity-60 mask-radial" />
      <div aria-hidden className="absolute -top-56 left-1/2 -z-10 size-[48rem] -translate-x-1/2 bg-[radial-gradient(circle,rgb(59_180_204/0.16),transparent_62%)]" />
      <div className="flex w-full max-w-md flex-col items-center gap-8">
        <div className="flex items-center gap-3">
          <Logo className="h-11 w-auto" />
          <span className="border-l border-line pl-3 font-mono text-xs tracking-[0.2em] text-subtle uppercase">Admin</span>
        </div>
        <div className="w-full rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">{children}</div>
        <p className="text-center text-xs text-subtle">Akses terbatas untuk staf PT Duta Firza Mulia. Aktivitas dicatat.</p>
      </div>
    </div>
  )
}
