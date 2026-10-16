/** @jsxRuntime automatic @jsxImportSource react */
import { Button, Heading, Text } from 'react-email'
import { EmailLayout, muted, text } from './layout'

export type StaffEmailData = { name: string; url: string }

/** Invitation to the admin: set a password (then enrol 2FA on first sign-in). */
export function StaffInvite({ name, url }: StaffEmailData) {
  return (
    <EmailLayout preview="Undangan ke Admin DF18" footer="Tautan berlaku 24 jam. Abaikan email ini jika Anda tidak mengharapkannya.">
      <Heading as="h2" style={{ fontSize: 20, margin: '0 0 16px', color: '#0f172a' }}>
        Halo {name}, Anda diundang ke Admin DF18
      </Heading>
      <Text style={text}>Atur kata sandi Anda untuk mengaktifkan akun. Setelah masuk, Anda akan diminta mengaktifkan autentikasi dua faktor (aplikasi authenticator).</Text>
      <Button href={url} style={{ background: '#0e7fa0', color: '#fff', padding: '12px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600 }}>
        Atur kata sandi
      </Button>
      <Text style={{ ...muted, marginTop: 16 }}>Jika tombol tidak berfungsi, salin tautan ini: {url}</Text>
    </EmailLayout>
  )
}

export function StaffPasswordReset({ name, url }: StaffEmailData) {
  return (
    <EmailLayout preview="Atur ulang kata sandi Admin DF18" footer="Tautan berlaku 24 jam. Jika Anda tidak meminta ini, abaikan email ini — kata sandi Anda tidak berubah.">
      <Heading as="h2" style={{ fontSize: 20, margin: '0 0 16px', color: '#0f172a' }}>
        Atur ulang kata sandi
      </Heading>
      <Text style={text}>Halo {name}, kami menerima permintaan untuk mengatur ulang kata sandi akun Admin DF18 Anda.</Text>
      <Button href={url} style={{ background: '#0e7fa0', color: '#fff', padding: '12px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600 }}>
        Atur ulang kata sandi
      </Button>
      <Text style={{ ...muted, marginTop: 16 }}>Jika tombol tidak berfungsi, salin tautan ini: {url}</Text>
    </EmailLayout>
  )
}
