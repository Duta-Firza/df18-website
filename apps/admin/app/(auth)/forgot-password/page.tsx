import type { Metadata } from 'next'
import { ForgotPasswordForm } from '@/components/auth/password-forms'

export const metadata: Metadata = { title: 'Lupa kata sandi' }

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Lupa kata sandi</h1>
        <p className="text-sm text-muted">Kami akan mengirim tautan untuk mengatur ulang kata sandi ke email Anda.</p>
      </div>
      <ForgotPasswordForm />
    </div>
  )
}
