import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { SetupTwoFactor } from '@/components/auth/setup-two-factor'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Aktifkan verifikasi dua langkah' }

export default async function SetupTwoFactorPage() {
  const staff = await requireStaff(undefined, { allowWithout2fa: true })
  if (staff.twoFactorEnabled) redirect('/')
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Aktifkan verifikasi dua langkah</h1>
        <p className="text-sm text-muted">
          Wajib untuk semua staf. Siapkan aplikasi authenticator (Google Authenticator, Microsoft Authenticator, 1Password, dll.).
        </p>
      </div>
      <SetupTwoFactor email={staff.email} />
    </div>
  )
}
