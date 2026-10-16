import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/password-forms'

export const metadata: Metadata = { title: 'Atur kata sandi' }

export default async function ResetPasswordPage(props: PageProps<'/reset-password'>) {
  const { token, error } = await props.searchParams
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Atur kata sandi</h1>
        <p className="text-sm text-muted">Minimal 12 karakter. Gunakan kalimat sandi yang panjang dan unik.</p>
      </div>
      <ResetPasswordForm token={typeof token === 'string' ? token : ''} invalid={Boolean(error)} />
    </div>
  )
}
