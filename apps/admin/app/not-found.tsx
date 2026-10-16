import { buttonVariants } from '@df18/ui/components/button'
import { Logo } from '@df18/ui/components/logo'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' }

/** Admin 404 (Next's built-in page uses inline styles, which the CSP blocks). */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo className="h-10 w-auto" />
      <div className="space-y-2">
        <p className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">404</p>
        <h1 className="font-display text-2xl font-semibold text-fg">Halaman tidak ditemukan</h1>
        <p className="max-w-sm text-sm text-muted">
          Alamat ini tidak ada atau datanya sudah dihapus.
        </p>
      </div>
      <Link href="/" className={buttonVariants({ size: 'sm' })}>
        Kembali ke dashboard
      </Link>
    </div>
  )
}
