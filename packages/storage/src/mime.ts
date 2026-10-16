/** The only file types the media library stores and serves (by extension, lowercase). */
export const MEDIA_TYPES = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
} as const

export type MediaExtension = keyof typeof MEDIA_TYPES

export function extensionOf(key: string): string {
  const name = key.split('/').pop() ?? ''
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
}

/** Content type for a key from the whitelist, or null when the extension is not allowed. */
export function contentTypeForKey(key: string): string | null {
  const ext = extensionOf(key)
  return Object.hasOwn(MEDIA_TYPES, ext) ? MEDIA_TYPES[ext as MediaExtension] : null
}
