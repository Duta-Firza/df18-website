import type { Locale } from './model'

/** Attachment limits and messages (client-safe: used by forms and by the server-side checks). */
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024
export const MAX_ATTACHMENTS_PER_MESSAGE = 5
export const MAX_ATTACHMENTS_TOTAL_BYTES = 25 * 1024 * 1024

/** For `<input type="file" accept>`; the server decides from the bytes anyway. */
export const ACCEPTED_EXTENSIONS = [
  'jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'docx', 'xlsx', 'pptx', 'zip',
  'txt', 'log', 'csv', 'json', 'md', 'eml', 'asc', 'gpg', 'pgp',
] as const
export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.map((e) => `.${e}`).join(',')

export type AttachmentErrorCode =
  | 'empty'
  | 'too_large'
  | 'too_many'
  | 'total_too_large'
  | 'type_not_allowed'
  | 'unrecognized'
  | 'infected'
  | 'scan_unavailable'

const MB = (n: number) => `${Math.round(n / 1024 / 1024)} MB`

const messages: Record<AttachmentErrorCode, Record<Locale, (detail?: string) => string>> = {
  empty: { id: () => 'File kosong.', en: () => 'The file is empty.' },
  too_large: {
    id: () => `Ukuran file melebihi ${MB(MAX_ATTACHMENT_BYTES)}.`,
    en: () => `The file is larger than ${MB(MAX_ATTACHMENT_BYTES)}.`,
  },
  too_many: {
    id: () => `Maksimal ${MAX_ATTACHMENTS_PER_MESSAGE} lampiran per pesan.`,
    en: () => `At most ${MAX_ATTACHMENTS_PER_MESSAGE} attachments per message.`,
  },
  total_too_large: {
    id: () => `Total ukuran lampiran melebihi ${MB(MAX_ATTACHMENTS_TOTAL_BYTES)}.`,
    en: () => `Attachments exceed ${MB(MAX_ATTACHMENTS_TOTAL_BYTES)} in total.`,
  },
  type_not_allowed: {
    id: (d) => `Jenis file ${d ?? 'ini'} tidak diizinkan.`,
    en: (d) => `${d ?? 'This'} files are not allowed.`,
  },
  unrecognized: {
    id: (d) => `Isi file tidak sesuai dengan ekstensi${d ? ` .${d}` : ''}.`,
    en: (d) => `The file content does not match its${d ? ` .${d}` : ''} extension.`,
  },
  infected: {
    id: () => 'File terdeteksi mengandung malware dan ditolak.',
    en: () => 'The file was flagged as malware and rejected.',
  },
  scan_unavailable: {
    id: () => 'Pemindaian antivirus sedang tidak tersedia. Coba lagi beberapa saat lagi.',
    en: () => 'Virus scanning is unavailable right now. Please try again shortly.',
  },
}

export function attachmentErrorMessage(code: AttachmentErrorCode, locale: Locale = 'id', detail?: string) {
  return messages[code][locale](detail)
}

/** Help text under file inputs. */
export const acceptedTypesText = (locale: Locale = 'id') =>
  locale === 'en'
    ? `JPG, PNG, GIF, WebP, PDF, DOCX, XLSX, PPTX, ZIP, TXT/LOG/CSV/JSON, EML, PGP (.asc/.gpg). Up to ${MAX_ATTACHMENTS_PER_MESSAGE} files, max. ${MB(MAX_ATTACHMENT_BYTES)} each.`
    : `JPG, PNG, GIF, WebP, PDF, DOCX, XLSX, PPTX, ZIP, TXT/LOG/CSV/JSON, EML, PGP (.asc/.gpg). Maks. ${MAX_ATTACHMENTS_PER_MESSAGE} file, ${MB(MAX_ATTACHMENT_BYTES)} per file.`

/** Raster images can be previewed inline (with a locked-down CSP); everything else downloads. */
export const isPreviewableImage = (mime: string) =>
  ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(mime)

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}
