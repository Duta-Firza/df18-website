/** @jsxRuntime automatic @jsxImportSource react */
import { Button, Heading, Section, Text } from 'react-email'
import { EmailLayout, muted, text } from './layout'

/**
 * Support ticket emails. Customer emails follow the ticket's language (ID/EN); staff emails are in
 * Indonesian like the admin. Customer emails link to the ticket through a signed access link, so they
 * work for guests and registered customers alike.
 */
type Locale = 'id' | 'en'

const h2 = { fontSize: 20, margin: '0 0 16px', color: '#0f172a' } as const
const button = { background: '#0e7fa0', color: '#fff', padding: '12px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600 } as const
const quote = {
  ...text,
  whiteSpace: 'pre-wrap' as const,
  color: '#334155',
  borderLeft: '3px solid #cbd5e1',
  paddingLeft: 12,
  margin: '8px 0 16px',
}

const customerFooter: Record<Locale, string> = {
  id: 'Email ini dikirim otomatis oleh sistem Support DF18. Jangan membalas email ini — gunakan tombol di atas untuk membalas tiket. Jangan teruskan email ini: tautannya memberi akses ke tiket Anda.',
  en: 'This email was sent automatically by DF18 Support. Please do not reply to it — use the button above to reply to your ticket. Do not forward this email: its link gives access to your ticket.',
}

export type CustomerTicketEmail = {
  locale: Locale
  name: string
  trackingId: string
  subject: string
  /** Signed access link to the ticket in the portal. */
  url: string
}

function Linked({ url, label, locale }: { url: string; label: string; locale: Locale }) {
  return (
    <>
      <Button href={url} style={button}>
        {label}
      </Button>
      <Text style={{ ...muted, marginTop: 16 }}>
        {locale === 'en' ? 'If the button does not work, copy this link:' : 'Jika tombol tidak berfungsi, salin tautan ini:'} {url}
      </Text>
    </>
  )
}

function Meta({ rows }: { rows: [string, string | undefined][] }) {
  return (
    <Section style={{ background: '#f8fafc', borderRadius: 8, padding: '12px 16px', margin: '0 0 16px' }}>
      {rows
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <Text key={k} style={{ ...muted, margin: '2px 0' }}>
            <strong style={{ color: '#0f172a' }}>{k}:</strong> {v}
          </Text>
        ))}
    </Section>
  )
}

// ---------------------------------------------------------------------------------------------
// Customer

export function TicketCreated(d: CustomerTicketEmail & { categoryName: string; message: string }) {
  const en = d.locale === 'en'
  return (
    <EmailLayout preview={en ? `Ticket ${d.trackingId} received` : `Tiket ${d.trackingId} diterima`} footer={customerFooter[d.locale]}>
      <Heading as="h2" style={h2}>
        {en ? 'We have received your ticket' : 'Tiket Anda telah kami terima'}
      </Heading>
      <Text style={text}>
        {en
          ? `Hello ${d.name}, thank you for contacting DF18 Support. Our team will review your ticket and reply as soon as possible. Keep your tracking ID to follow up on this ticket.`
          : `Halo ${d.name}, terima kasih telah menghubungi Support DF18. Tim kami akan meninjau tiket Anda dan membalas secepatnya. Simpan ID pelacakan untuk menindaklanjuti tiket ini.`}
      </Text>
      <Meta
        rows={[
          [en ? 'Tracking ID' : 'ID pelacakan', d.trackingId],
          [en ? 'Subject' : 'Subjek', d.subject],
          [en ? 'Category' : 'Kategori', d.categoryName],
        ]}
      />
      <Text style={{ ...muted, margin: '0 0 4px' }}>{en ? 'Your message:' : 'Pesan Anda:'}</Text>
      <Text style={quote}>{d.message}</Text>
      <Linked url={d.url} label={en ? 'View ticket' : 'Lihat tiket'} locale={d.locale} />
    </EmailLayout>
  )
}

export const ticketCreatedSubject = (d: { locale: Locale; trackingId: string; subject: string }) =>
  d.locale === 'en' ? `[${d.trackingId}] Ticket received: ${d.subject}` : `[${d.trackingId}] Tiket diterima: ${d.subject}`

function RatePrompt({ url, locale }: { url?: string; locale: Locale }) {
  if (!url) return null
  return (
    <Text style={{ ...muted, margin: '16px 0 0' }}>
      {locale === 'en' ? 'How did we do? ' : 'Bagaimana penanganan kami? '}
      <a href={url} style={{ color: '#0e7fa0' }}>
        {locale === 'en' ? 'Rate this ticket' : 'Beri penilaian'}
      </a>
    </Text>
  )
}

export function TicketReplied(
  d: CustomerTicketEmail & { staffName: string; message: string; statusText?: string; resolved?: boolean; rateUrl?: string },
) {
  const en = d.locale === 'en'
  return (
    <EmailLayout preview={en ? `New reply on ${d.trackingId}` : `Balasan baru untuk ${d.trackingId}`} footer={customerFooter[d.locale]}>
      <Heading as="h2" style={h2}>
        {en ? 'There is a new reply to your ticket' : 'Ada balasan baru untuk tiket Anda'}
      </Heading>
      <Meta
        rows={[
          [en ? 'Tracking ID' : 'ID pelacakan', d.trackingId],
          [en ? 'Subject' : 'Subjek', d.subject],
          [en ? 'Status' : 'Status', d.statusText],
        ]}
      />
      <Text style={{ ...muted, margin: '0 0 4px' }}>{d.staffName} — DF18:</Text>
      <Text style={quote}>{d.message}</Text>
      {d.resolved ? (
        <Text style={text}>
          {en
            ? 'We have marked this ticket as resolved. If you still need help, reply from the ticket page and it will be reopened.'
            : 'Kami menandai tiket ini selesai. Jika masih membutuhkan bantuan, balas dari halaman tiket dan tiket akan dibuka kembali.'}
        </Text>
      ) : null}
      <Linked url={d.url} label={en ? 'Reply to ticket' : 'Balas tiket'} locale={d.locale} />
      {d.resolved ? <RatePrompt url={d.rateUrl} locale={d.locale} /> : null}
    </EmailLayout>
  )
}

export const ticketRepliedSubject = (d: { locale: Locale; trackingId: string; subject: string }) =>
  d.locale === 'en' ? `[${d.trackingId}] New reply: ${d.subject}` : `[${d.trackingId}] Balasan baru: ${d.subject}`

export function TicketStatusChanged(d: CustomerTicketEmail & { statusText: string; resolved: boolean; rateUrl?: string }) {
  const en = d.locale === 'en'
  return (
    <EmailLayout preview={en ? `Ticket ${d.trackingId}: ${d.statusText}` : `Tiket ${d.trackingId}: ${d.statusText}`} footer={customerFooter[d.locale]}>
      <Heading as="h2" style={h2}>
        {en ? `Your ticket is now: ${d.statusText}` : `Status tiket Anda: ${d.statusText}`}
      </Heading>
      <Meta
        rows={[
          [en ? 'Tracking ID' : 'ID pelacakan', d.trackingId],
          [en ? 'Subject' : 'Subjek', d.subject],
        ]}
      />
      <Text style={text}>
        {d.resolved
          ? en
            ? 'If the issue is not resolved, open the ticket and reply — it will be reopened.'
            : 'Jika kendala belum teratasi, buka tiket dan kirim balasan — tiket akan dibuka kembali.'
          : en
            ? 'You can still view the conversation from the ticket page.'
            : 'Riwayat percakapan tetap dapat dilihat di halaman tiket.'}
      </Text>
      <Linked url={d.url} label={en ? 'View ticket' : 'Lihat tiket'} locale={d.locale} />
      <RatePrompt url={d.rateUrl} locale={d.locale} />
    </EmailLayout>
  )
}

export const ticketStatusSubject = (d: { locale: Locale; trackingId: string; statusText: string }) =>
  d.locale === 'en' ? `[${d.trackingId}] Status: ${d.statusText}` : `[${d.trackingId}] Status: ${d.statusText}`

export function TicketAccessLink(d: CustomerTicketEmail) {
  const en = d.locale === 'en'
  return (
    <EmailLayout preview={en ? `Access link for ${d.trackingId}` : `Tautan akses ${d.trackingId}`} footer={customerFooter[d.locale]}>
      <Heading as="h2" style={h2}>
        {en ? 'Your ticket access link' : 'Tautan akses tiket Anda'}
      </Heading>
      <Text style={text}>
        {en
          ? `Hello ${d.name}, someone (hopefully you) asked to open ticket ${d.trackingId} — "${d.subject}". Use the button below. If this was not you, ignore this email; nothing changes.`
          : `Halo ${d.name}, ada permintaan untuk membuka tiket ${d.trackingId} — "${d.subject}". Gunakan tombol di bawah. Jika bukan Anda, abaikan email ini; tidak ada yang berubah.`}
      </Text>
      <Linked url={d.url} label={en ? 'Open ticket' : 'Buka tiket'} locale={d.locale} />
    </EmailLayout>
  )
}

export const ticketAccessSubject = (d: { locale: Locale; trackingId: string }) =>
  d.locale === 'en' ? `[${d.trackingId}] Ticket access link` : `[${d.trackingId}] Tautan akses tiket`

// ---------------------------------------------------------------------------------------------
// Customer account

export function CustomerVerifyEmail(d: { locale: Locale; name: string; url: string }) {
  const en = d.locale === 'en'
  return (
    <EmailLayout
      preview={en ? 'Verify your email for DF18 Support' : 'Verifikasi email akun Support DF18'}
      footer={en ? 'The link is valid for 24 hours. If you did not create an account, ignore this email.' : 'Tautan berlaku 24 jam. Jika Anda tidak membuat akun, abaikan email ini.'}
    >
      <Heading as="h2" style={h2}>
        {en ? `Welcome, ${d.name}` : `Selamat datang, ${d.name}`}
      </Heading>
      <Text style={text}>
        {en
          ? 'Confirm your email address to activate your DF18 Support account. Tickets submitted with this address will appear in your account.'
          : 'Konfirmasi alamat email Anda untuk mengaktifkan akun Support DF18. Tiket yang pernah dikirim dengan alamat ini akan tampil di akun Anda.'}
      </Text>
      <Linked url={d.url} label={en ? 'Verify email' : 'Verifikasi email'} locale={d.locale} />
    </EmailLayout>
  )
}

export const customerVerifySubject = (locale: Locale) =>
  locale === 'en' ? 'Verify your email — DF18 Support' : 'Verifikasi email Anda — Support DF18'

export function CustomerPasswordReset(d: { locale: Locale; name: string; url: string }) {
  const en = d.locale === 'en'
  return (
    <EmailLayout
      preview={en ? 'Reset your DF18 Support password' : 'Atur ulang kata sandi Support DF18'}
      footer={en ? 'The link is valid for 1 hour. If you did not ask for this, ignore this email — your password stays the same.' : 'Tautan berlaku 1 jam. Jika Anda tidak memintanya, abaikan email ini — kata sandi Anda tidak berubah.'}
    >
      <Heading as="h2" style={h2}>
        {en ? 'Reset your password' : 'Atur ulang kata sandi'}
      </Heading>
      <Text style={text}>
        {en
          ? `Hello ${d.name}, we received a request to reset the password of your DF18 Support account.`
          : `Halo ${d.name}, kami menerima permintaan untuk mengatur ulang kata sandi akun Support DF18 Anda.`}
      </Text>
      <Linked url={d.url} label={en ? 'Reset password' : 'Atur ulang kata sandi'} locale={d.locale} />
    </EmailLayout>
  )
}

export const customerResetSubject = (locale: Locale) =>
  locale === 'en' ? 'Reset your password — DF18 Support' : 'Atur ulang kata sandi — Support DF18'

// ---------------------------------------------------------------------------------------------
// Staff (Indonesian)

export type StaffTicketEmail = {
  number: number
  trackingId: string
  subject: string
  categoryName: string
  priorityText: string
  requester: string
  /** Admin URL of the ticket. */
  url: string
}

const staffFooter = 'Notifikasi otomatis Admin DF18. Balas dari halaman tiket di admin, bukan dari email ini.'

function StaffMeta(d: StaffTicketEmail) {
  return (
    <Meta
      rows={[
        ['Tiket', `#${d.number} · ${d.trackingId}`],
        ['Pelanggan', d.requester],
        ['Kategori', d.categoryName],
        ['Prioritas', d.priorityText],
      ]}
    />
  )
}

export function StaffNewTicket(d: StaffTicketEmail & { message: string }) {
  return (
    <EmailLayout preview={`Tiket baru #${d.number}: ${d.subject}`} footer={staffFooter}>
      <Heading as="h2" style={h2}>
        Tiket baru: {d.subject}
      </Heading>
      <StaffMeta {...d} />
      <Text style={quote}>{d.message}</Text>
      <Button href={d.url} style={button}>
        Buka di admin
      </Button>
    </EmailLayout>
  )
}

export function StaffCustomerReply(d: StaffTicketEmail & { message: string; reopened: boolean }) {
  return (
    <EmailLayout preview={`Balasan pelanggan #${d.number}`} footer={staffFooter}>
      <Heading as="h2" style={h2}>
        {d.reopened ? 'Tiket dibuka kembali oleh pelanggan' : 'Balasan baru dari pelanggan'}
      </Heading>
      <StaffMeta {...d} />
      <Text style={quote}>{d.message}</Text>
      <Button href={d.url} style={button}>
        Buka di admin
      </Button>
    </EmailLayout>
  )
}

export function StaffAssigned(d: StaffTicketEmail & { by: string }) {
  return (
    <EmailLayout preview={`Tiket #${d.number} ditugaskan ke Anda`} footer={staffFooter}>
      <Heading as="h2" style={h2}>
        Tiket ditugaskan ke Anda
      </Heading>
      <Text style={text}>
        {d.by} menugaskan tiket “{d.subject}” kepada Anda.
      </Text>
      <StaffMeta {...d} />
      <Button href={d.url} style={button}>
        Buka di admin
      </Button>
    </EmailLayout>
  )
}

export const staffTicketSubject = (kind: 'new' | 'reply' | 'assigned', d: { number: number; subject: string }) =>
  `[#${d.number}] ${{ new: 'Tiket baru', reply: 'Balasan pelanggan', assigned: 'Ditugaskan ke Anda' }[kind]}: ${d.subject}`

// ---------------------------------------------------------------------------------------------
// DF18-CSIRT incident reports

export type IncidentEmailRows = {
  incidentType: string
  impact: string
  tlp: string
  occurred: string
  organization: string
}

const csirtFooter: Record<Locale, string> = {
  id: 'Email otomatis DF18-CSIRT. Jangan membalas email ini — tambahkan informasi lewat tombol di atas. Untuk informasi sensitif, gunakan enkripsi PGP DF18-CSIRT (fingerprint DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075).',
  en: 'Automatic email from DF18-CSIRT. Please do not reply — add information with the button above. For sensitive information use DF18-CSIRT PGP encryption (fingerprint DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075).',
}

export function IncidentReceived(d: CustomerTicketEmail & IncidentEmailRows & { urgent: boolean }) {
  const en = d.locale === 'en'
  return (
    <EmailLayout preview={en ? `Incident report ${d.trackingId} received` : `Laporan insiden ${d.trackingId} diterima`} footer={csirtFooter[d.locale]}>
      <Heading as="h2" style={h2}>
        {en ? 'DF18-CSIRT has received your incident report' : 'Laporan insiden Anda telah diterima DF18-CSIRT'}
      </Heading>
      <Text style={text}>
        {en
          ? `Hello ${d.name}, thank you for your report. An analyst will review it and contact you. ${d.urgent ? 'Reports with high or critical impact are handled around the clock; expect a first response within one hour.' : 'You will receive an update as soon as the report has been triaged.'}`
          : `Halo ${d.name}, terima kasih atas laporan Anda. Analis kami akan meninjau dan menghubungi Anda. ${d.urgent ? 'Laporan berdampak tinggi atau kritis ditangani 24 jam; respons pertama dalam satu jam.' : 'Anda akan menerima kabar setelah laporan selesai ditriase.'}`}
      </Text>
      <Meta
        rows={[
          [en ? 'Tracking ID' : 'ID pelacakan', d.trackingId],
          [en ? 'Subject' : 'Judul', d.subject],
          [en ? 'Incident type' : 'Tipe insiden', d.incidentType],
          [en ? 'Impact' : 'Dampak', d.impact],
          [en ? 'Occurred' : 'Waktu insiden', d.occurred],
          ['TLP', d.tlp],
        ]}
      />
      <Text style={text}>
        {en
          ? 'Preserve evidence (logs, affected systems, suspicious emails) and avoid wiping or reinstalling affected systems until advised. If the incident escalates, call +62 21 3973 1540.'
          : 'Simpan bukti (log, sistem terdampak, email mencurigakan) dan jangan menghapus atau menginstal ulang sistem terdampak sebelum ada arahan. Jika insiden memburuk, hubungi +62 21 3973 1540.'}
      </Text>
      <Linked url={d.url} label={en ? 'View report' : 'Lihat laporan'} locale={d.locale} />
    </EmailLayout>
  )
}

export const incidentReceivedSubject = (d: { locale: Locale; trackingId: string }) =>
  d.locale === 'en' ? `[${d.trackingId}] Incident report received — DF18-CSIRT` : `[${d.trackingId}] Laporan insiden diterima — DF18-CSIRT`

export function StaffNewIncident(d: StaffTicketEmail & IncidentEmailRows & { message: string; reportType: string }) {
  return (
    <EmailLayout preview={`Laporan insiden #${d.number}: ${d.subject}`} footer={staffFooter}>
      <Heading as="h2" style={h2}>
        Laporan insiden baru: {d.subject}
      </Heading>
      <Meta
        rows={[
          ['Tiket', `#${d.number} · ${d.trackingId}`],
          ['Pelapor', d.requester],
          ['Organisasi', d.organization],
          ['Tipe laporan', d.reportType],
          ['Tipe insiden', d.incidentType],
          ['Dampak / prioritas', `${d.impact} · ${d.priorityText}`],
          ['Waktu insiden', d.occurred],
          ['TLP', d.tlp],
        ]}
      />
      <Text style={quote}>{d.message}</Text>
      <Button href={d.url} style={button}>
        Buka di admin
      </Button>
    </EmailLayout>
  )
}

export const staffIncidentSubject = (d: { number: number; subject: string; tlp: string }) => `[#${d.number}] [${d.tlp}] Laporan insiden: ${d.subject}`

// ---------------------------------------------------------------------------------------------
// SLA alerts (staff)

export function StaffSlaAlert(
  d: StaffTicketEmail & { kind: 'warning' | 'breach'; timer: 'firstResponse' | 'resolution'; due: string; left?: string },
) {
  const what = d.timer === 'firstResponse' ? 'respons pertama' : 'penyelesaian'
  return (
    <EmailLayout preview={`SLA ${what} #${d.number}`} footer={staffFooter}>
      <Heading as="h2" style={h2}>
        {d.kind === 'breach' ? `SLA ${what} terlewati` : `SLA ${what} hampir habis`}
      </Heading>
      <Text style={text}>
        {d.kind === 'breach'
          ? `Batas waktu ${what} untuk tiket “${d.subject}” terlewati pada ${d.due} WIB. Tangani segera atau perbarui statusnya.`
          : `Sisa waktu ${what} untuk tiket “${d.subject}” tinggal ${d.left} (batas ${d.due} WIB).`}
      </Text>
      <StaffMeta {...d} />
      <Button href={d.url} style={button}>
        Buka di admin
      </Button>
    </EmailLayout>
  )
}

export const staffSlaSubject = (d: { number: number; subject: string; kind: 'warning' | 'breach'; timer: 'firstResponse' | 'resolution' }) =>
  `[#${d.number}] ${d.kind === 'breach' ? 'SLA terlewati' : 'SLA hampir habis'} (${d.timer === 'firstResponse' ? 'respons pertama' : 'penyelesaian'}): ${d.subject}`
