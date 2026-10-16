import { MAX_UPLOAD_BYTES, type MediaItem } from './types'

export type UploadResult =
  { ok: true; media: MediaItem; duplicate: boolean } | { ok: false; error: string }

/** Upload one file to /api/media/upload with progress (fetch has no upload progress, hence XHR). */
export function uploadMedia(
  file: File,
  { folder, onProgress }: { folder?: string; onProgress?: (fraction: number) => void } = {},
) {
  return new Promise<UploadResult>((resolve) => {
    if (file.size > MAX_UPLOAD_BYTES)
      return resolve({ ok: false, error: 'Ukuran file melebihi batas 10 MB.' })
    if (file.size === 0) return resolve({ ok: false, error: 'File kosong.' })
    const body = new FormData()
    body.append('file', file)
    if (folder) body.append('folder', folder)
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/media/upload')
    xhr.responseType = 'json'
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total)
    }
    xhr.onload = () => {
      const res = xhr.response as { media?: MediaItem; duplicate?: boolean; error?: string } | null
      if (xhr.status >= 200 && xhr.status < 300 && res?.media)
        resolve({ ok: true, media: res.media, duplicate: Boolean(res.duplicate) })
      else
        resolve({
          ok: false,
          error:
            res?.error ??
            (xhr.status === 413
              ? 'Ukuran file melebihi batas 10 MB.'
              : `Unggahan gagal (HTTP ${xhr.status}).`),
        })
    }
    xhr.onerror = () => resolve({ ok: false, error: 'Koneksi terputus. Coba lagi.' })
    xhr.onabort = () => resolve({ ok: false, error: 'Unggahan dibatalkan.' })
    xhr.send(body)
  })
}
