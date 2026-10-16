import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/auth/login-form'
import { getSession } from '@/lib/auth'

export const metadata: Metadata = { title: 'Masuk' }

export default async function LoginPage(props: PageProps<'/login'>) {
  const { next, error } = await props.searchParams
  if (await getSession()) redirect('/')
  const safeNext = typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/'
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Masuk ke Admin</h1>
        <p className="text-sm text-muted">Gunakan akun staf Anda. Verifikasi dua langkah wajib digunakan.</p>
      </div>
      <LoginForm next={safeNext} banned={error === 'banned'} />
    </div>
  )
}
