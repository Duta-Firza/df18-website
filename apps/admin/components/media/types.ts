/** Media record as sent to the admin UI (serialisable). */
export type MediaItem = {
  id: string
  url: string
  kind: 'image' | 'document'
  filename: string
  mime: string
  size: number
  width?: number
  height?: number
  blurDataURL?: string
  alt: { id: string; en: string }
  folder: string
  uploadedBy?: { id?: string; email?: string }
  createdAt: string
  updatedAt: string
}

export type MediaPage = {
  items: MediaItem[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export type MediaFilter = 'all' | 'image' | 'document'

export const MEDIA_PAGE_SIZE = 40

/** Uploads are limited to 10 MB (checked again on the server). */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

export const ACCEPT_ANY =
  'image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml,application/pdf,.jpg,.jpeg,.png,.webp,.avif,.gif,.svg,.pdf'
export const ACCEPT_IMAGES =
  'image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.avif,.gif,.svg'

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function typeLabel(mime: string) {
  const labels: Record<string, string> = {
    'image/jpeg': 'JPEG',
    'image/png': 'PNG',
    'image/webp': 'WebP',
    'image/avif': 'AVIF',
    'image/gif': 'GIF',
    'image/svg+xml': 'SVG',
    'application/pdf': 'PDF',
  }
  return labels[mime] ?? mime
}
