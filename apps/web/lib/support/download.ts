/** RFC 5987 `attr-char` is narrower than what encodeURIComponent leaves alone. */
const encodeRfc5987 = (value: string) =>
  encodeURIComponent(value).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  )

/**
 * `Content-Disposition` for a download: an ASCII fallback for old clients plus the exact UTF-8 name
 * (RFC 6266 / RFC 5987). Quotes, backslashes and control characters never reach the header.
 */
export function contentDisposition(filename: string, type: 'attachment' | 'inline' = 'attachment') {
  const clean = filename.replace(/[\p{Cc}\\/]/gu, '').trim() || 'file'
  const ascii = clean.replace(/[^\x20-\x7e]/g, '_').replace(/["%;]/g, '_')
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeRfc5987(clean)}`
}
