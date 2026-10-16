import { TriangleAlert } from 'lucide-react'

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-fg">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
      {message}
    </p>
  )
}

/** Map Better Auth error codes to Indonesian messages. */
export function authErrorMessage(error: { code?: string; message?: string; status?: number } | null | undefined): string {
  if (!error) return 'Terjadi kesalahan. Coba lagi.'
  const map: Record<string, string> = {
    INVALID_EMAIL_OR_PASSWORD: 'Email atau kata sandi salah.',
    INVALID_TWO_FACTOR_CODE: 'Kode tidak valid. Periksa jam perangkat Anda lalu coba lagi.',
    INVALID_CODE: 'Kode tidak valid.',
    INVALID_BACKUP_CODE: 'Kode cadangan tidak valid.',
    TOO_MANY_ATTEMPTS: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
    INVALID_PASSWORD: 'Kata sandi salah.',
    PASSWORD_TOO_SHORT: 'Kata sandi minimal 12 karakter.',
    INVALID_TOKEN: 'Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru.',
    BANNED_USER: 'Akun Anda dinonaktifkan. Hubungi administrator.',
    PASSWORD_COMPROMISED: 'Kata sandi ini pernah bocor di internet. Gunakan kata sandi lain.',
  }
  if (error.status === 429) return 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.'
  return (error.code && map[error.code]) || error.message || 'Terjadi kesalahan. Coba lagi.'
}
