/** @jsxRuntime automatic @jsxImportSource react */
import { Heading, Text } from 'react-email'
import { EmailLayout, muted, text } from './layout'

export type InquiryEmailData = {
  name: string
  company?: string
  email: string
  phone?: string
  interest?: string
  message: string
  locale: string
  id: string
}

/** Notification to the DF18 team. */
export function InquiryNotification(d: InquiryEmailData) {
  return (
    <EmailLayout
      preview={`Inquiry baru dari ${d.name}`}
      footer={`Inquiry ID ${d.id} · dikirim dari formulir kontak df18.co.id`}
    >
      <Heading as="h2" style={{ fontSize: 20, margin: '0 0 16px', color: '#0f172a' }}>
        Inquiry baru dari website
      </Heading>
      <Text style={muted}>Nama: {d.name}</Text>
      {d.company ? <Text style={muted}>Perusahaan: {d.company}</Text> : null}
      <Text style={muted}>Email: {d.email}</Text>
      {d.phone ? <Text style={muted}>Telepon: {d.phone}</Text> : null}
      {d.interest ? <Text style={muted}>Minat: {d.interest}</Text> : null}
      <Text style={muted}>Bahasa: {d.locale.toUpperCase()}</Text>
      <Text style={{ ...text, marginTop: 16, whiteSpace: 'pre-wrap' }}>{d.message}</Text>
    </EmailLayout>
  )
}

const copy = {
  id: {
    preview: 'Pesan Anda telah kami terima',
    heading: 'Terima kasih, pesan Anda telah kami terima.',
    body: 'Tim DF18 akan meninjau pesan Anda dan menghubungi Anda kembali pada jam kerja (Senin–Jumat, 08.00–17.00 WIB). Untuk insiden siber yang sedang berlangsung, hubungi DF18-CSIRT di sirt@csirt.df18.co.id.',
    yourMessage: 'Pesan Anda:',
    footer:
      'Email ini dikirim otomatis karena Anda mengisi formulir kontak di df18.co.id. Jika bukan Anda, abaikan email ini.',
  },
  en: {
    preview: 'We have received your message',
    heading: 'Thank you — we have received your message.',
    body: 'The DF18 team will review your message and get back to you during business hours (Monday–Friday, 08:00–17:00 WIB). For an ongoing cyber incident, contact DF18-CSIRT at sirt@csirt.df18.co.id.',
    yourMessage: 'Your message:',
    footer:
      'This email was sent automatically because you used the contact form on df18.co.id. If this was not you, please ignore it.',
  },
}

/** Acknowledgement to the sender, in their language. */
export function InquiryAcknowledgement(d: InquiryEmailData) {
  const c = d.locale === 'en' ? copy.en : copy.id
  return (
    <EmailLayout preview={c.preview} footer={c.footer}>
      <Heading as="h2" style={{ fontSize: 20, margin: '0 0 16px', color: '#0f172a' }}>
        {c.heading}
      </Heading>
      <Text style={text}>{c.body}</Text>
      <Text style={{ ...muted, marginTop: 16 }}>{c.yourMessage}</Text>
      <Text style={{ ...text, whiteSpace: 'pre-wrap', color: '#334155' }}>{d.message}</Text>
    </EmailLayout>
  )
}

export const inquiryAckSubject = (locale: string) =>
  locale === 'en' ? 'We have received your message — DF18' : 'Pesan Anda telah kami terima — DF18'
