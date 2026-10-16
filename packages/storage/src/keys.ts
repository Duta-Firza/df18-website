/**
 * Storage keys look like `2026/10/V1StGXR8_Z-logo-partner.png`: forward-slash separated segments of
 * `[A-Za-z0-9._-]`, never starting with a dot, no `..`, no leading slash, no backslashes. Anything else
 * is rejected before it reaches the filesystem or the bucket.
 */
const SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/
const MAX_KEY_LENGTH = 512

export class InvalidKeyError extends Error {
  constructor(key: string) {
    super(`Invalid storage key: ${JSON.stringify(key.slice(0, 100))}`)
    this.name = 'InvalidKeyError'
  }
}

export function isValidKey(key: unknown): key is string {
  if (typeof key !== 'string' || !key || key.length > MAX_KEY_LENGTH) return false
  if (key.includes('..') || key.includes('\\') || key.startsWith('/')) return false
  return key.split('/').every((segment) => SEGMENT.test(segment))
}

export function assertValidKey(key: string): string {
  if (!isValidKey(key)) throw new InvalidKeyError(String(key))
  return key
}

/**
 * Original filename → safe, readable key segment: ASCII only, lowercase, words joined with `-`,
 * extension kept (and replaced by `ext` when given, e.g. the type detected from the bytes).
 */
export function sanitizeFilename(name: string, ext?: string): string {
  const base = name.split(/[\\/]/).pop() ?? ''
  const dot = base.lastIndexOf('.')
  const stem = dot > 0 ? base.slice(0, dot) : base
  const originalExt = dot > 0 ? base.slice(dot + 1) : ''
  const clean = (s: string) =>
    s
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  const safeStem = clean(stem).slice(0, 80).replace(/-+$/, '') || 'file'
  const safeExt = clean(ext ?? originalExt)
    .replace(/-/g, '')
    .slice(0, 10)
  return safeExt ? `${safeStem}.${safeExt}` : safeStem
}

/** `YYYY/MM/<id>-<sanitized filename>` (UTC month). */
export function buildKey(filename: string, id: string, date = new Date()): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return assertValidKey(`${year}/${month}/${id}-${filename}`)
}
