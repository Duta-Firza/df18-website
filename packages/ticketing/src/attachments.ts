import { fileTypeFromBuffer } from 'file-type'
import { MAX_ATTACHMENT_BYTES, type AttachmentErrorCode } from './limits'

/**
 * Ticket attachments: what the bytes really are decides acceptance (never the name or the browser's
 * MIME type). Files are stored unmodified — they can be evidence, so no re-encoding or metadata
 * stripping — kept in private storage and only ever downloaded as attachments.
 */
export type AttachmentKind = 'image' | 'pdf' | 'office' | 'archive' | 'text' | 'pgp'

/** Detected binary types we accept: mime → [extension, kind]. */
export const BINARY: Record<string, [string, AttachmentKind]> = {
  'image/jpeg': ['jpg', 'image'],
  'image/png': ['png', 'image'],
  'image/gif': ['gif', 'image'],
  'image/webp': ['webp', 'image'],
  'application/pdf': ['pdf', 'pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx', 'office'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx', 'office'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['pptx', 'office'],
  'application/zip': ['zip', 'archive'],
}

/** Plain-text extensions (logs, exports, armored PGP, saved emails). */
export const TEXT_EXT: Record<string, string> = {
  txt: 'text/plain',
  log: 'text/plain',
  csv: 'text/csv',
  json: 'application/json',
  md: 'text/plain',
  eml: 'message/rfc822',
  asc: 'application/pgp-encrypted',
}

/** Binary OpenPGP files (encrypted evidence for DF18-CSIRT). */
export const PGP_EXT = new Set(['gpg', 'pgp'])

export type { AttachmentErrorCode } from './limits'

export type InspectedAttachment =
  | { ok: true; mime: string; ext: string; kind: AttachmentKind }
  | { ok: false; code: AttachmentErrorCode; detail?: string }

export function extensionOfName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? ''
  const dot = base.lastIndexOf('.')
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : ''
}

/** Text means: no NUL bytes and (almost) no other control characters. */
function looksLikeText(buf: Buffer): boolean {
  let control = 0
  for (const byte of buf) {
    if (byte === 0) return false
    if (byte < 0x20 && byte !== 0x09 && byte !== 0x0a && byte !== 0x0d && byte !== 0x0c && byte !== 0x1b)
      control++
  }
  return control <= buf.length / 100
}

/** First OpenPGP packet is one that starts an encrypted/signed/compressed message (RFC 9580 §4). */
function looksLikeOpenPgp(buf: Buffer): boolean {
  const first = buf[0]
  if (first === undefined || (first & 0x80) === 0) return false
  const tag = first & 0x40 ? first & 0x3f : (first >> 2) & 0x0f
  return [1, 2, 3, 4, 8, 11, 18, 20].includes(tag)
}

export async function inspectAttachment(buf: Buffer, filename: string): Promise<InspectedAttachment> {
  if (buf.length === 0) return { ok: false, code: 'empty' }
  if (buf.length > MAX_ATTACHMENT_BYTES) return { ok: false, code: 'too_large' }
  const ext = extensionOfName(filename)
  const detected = await fileTypeFromBuffer(buf)

  if (detected) {
    const accepted = BINARY[detected.mime]
    if (accepted) return { ok: true, mime: detected.mime, ext: accepted[0], kind: accepted[1] }
    // ASCII-armored OpenPGP ("-----BEGIN PGP MESSAGE-----").
    if (detected.mime === 'application/pgp-encrypted')
      return { ok: true, mime: detected.mime, ext: ext === 'asc' || PGP_EXT.has(ext) ? ext : 'asc', kind: 'pgp' }
    // Encrypted evidence is opaque; file-type may still guess something for its first bytes.
    if (PGP_EXT.has(ext) && looksLikeOpenPgp(buf))
      return { ok: true, mime: 'application/pgp-encrypted', ext, kind: 'pgp' }
    return { ok: false, code: 'type_not_allowed', detail: detected.ext.toUpperCase() }
  }
  if (PGP_EXT.has(ext)) {
    return looksLikeOpenPgp(buf)
      ? { ok: true, mime: 'application/pgp-encrypted', ext, kind: 'pgp' }
      : { ok: false, code: 'unrecognized', detail: ext }
  }
  if (Object.hasOwn(TEXT_EXT, ext) && looksLikeText(buf)) {
    return { ok: true, mime: TEXT_EXT[ext]!, ext, kind: ext === 'asc' ? 'pgp' : 'text' }
  }
  return { ok: false, code: ext ? 'unrecognized' : 'type_not_allowed', detail: ext || undefined }
}
