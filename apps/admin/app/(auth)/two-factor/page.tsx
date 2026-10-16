import type { Metadata } from 'next'
import { TwoFactorForm } from '@/components/auth/two-factor-form'

export const metadata: Metadata = { title: 'Verifikasi dua langkah' }

export default async function TwoFactorPage(props: PageProps<'/two-factor'>) {
  const { next } = await props.searchParams
  const safeNext = typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/'
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Verifikasi dua langkah</h1>
        <p className="text-sm text-muted">Masukkan kode 6 digit dari aplikasi authenticator Anda.</p>
      </div>
      <TwoFactorForm next={safeNext} />
    </div>
  )
}
