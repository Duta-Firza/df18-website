import 'server-only'
import type { MediaRecord } from '@df18/db/admin'
import { extensionOf, mediaUrl } from '@df18/storage'
import { checkSvg, looksLikeSvg } from '@df18/storage/svg'
import { fileTypeFromBuffer } from 'file-type'
import sharp from 'sharp'
import type { MediaItem } from '@/components/media/types'

export function toMediaItem(record: MediaRecord): MediaItem {
  return {
    id: record.id,
    url: mediaUrl(record),
    kind: record.mime.startsWith('image/') ? 'image' : 'document',
    filename: record.filename,
    mime: record.mime,
    size: record.size,
    width: record.width,
    height: record.height,
    blurDataURL: record.blurDataURL,
    alt: record.alt,
    folder: record.folder,
    uploadedBy: record.uploadedBy
      ? { id: record.uploadedBy.id, email: record.uploadedBy.email }
      : undefined,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

const RASTER: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
}

/** Images above this are refused (decompression bombs; nothing on the site needs more than ~40 MP). */
const MAX_PIXELS = 40_000_000

export type InspectedUpload =
  | {
      ok: true
      mime: string
      ext: string
      width?: number
      height?: number
      blurDataURL?: string
      /** Bytes to store when they differ from the upload (e.g. JPEG with EXIF/GPS removed). */
      body?: Buffer
    }
  | { ok: false; error: string }

const SUPPORTED = 'Format yang didukung: JPG, PNG, WebP, AVIF, GIF, SVG, dan PDF.'

/**
 * Decide what an uploaded file really is from its bytes (never trusting the name or the browser's
 * MIME type), and collect image dimensions + a tiny blur placeholder for raster images.
 */
export async function inspectUpload(
  buf: Buffer,
  filename: string,
  declaredType: string,
): Promise<InspectedUpload> {
  const detected = await fileTypeFromBuffer(buf)
  const declaredExt = extensionOf(filename)

  if (detected && RASTER[detected.mime]) {
    try {
      const image = sharp(buf, { limitInputPixels: MAX_PIXELS, animated: false })
      const meta = await image.metadata()
      if (meta.width * meta.height > MAX_PIXELS)
        return { ok: false, error: 'Resolusi gambar terlalu besar (maks. 40 megapiksel).' }
      const blur = await image
        .clone()
        .autoOrient()
        .resize(16, 16, { fit: 'inside' })
        .webp({ quality: 40 })
        .toBuffer()
      // Photos carry EXIF (camera, GPS location…): re-encode JPEG/WebP without metadata, keeping
      // orientation and the colour profile. Other formats are stored as uploaded.
      const body =
        detected.mime === 'image/jpeg'
          ? await image.clone().autoOrient().keepIccProfile().jpeg({ quality: 90, mozjpeg: true }).toBuffer()
          : detected.mime === 'image/webp' && meta.exif
            ? await image.clone().autoOrient().keepIccProfile().webp({ quality: 90 }).toBuffer()
            : undefined
      return {
        ok: true,
        mime: detected.mime,
        ext: RASTER[detected.mime]!,
        body,
        width: meta.autoOrient?.width ?? meta.width,
        height: meta.autoOrient?.height ?? meta.height,
        blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
      }
    } catch (error) {
      console.error('[media] image decode failed', error)
      return { ok: false, error: 'Gambar rusak atau tidak dapat dibaca.' }
    }
  }

  if (detected?.mime === 'application/pdf') return { ok: true, mime: 'application/pdf', ext: 'pdf' }

  const svgLike =
    (!detected || detected.mime === 'application/xml') &&
    (declaredExt === 'svg' || declaredType === 'image/svg+xml' || looksLikeSvg(buf))
  if (svgLike) {
    if (!looksLikeSvg(buf))
      return { ok: false, error: `Isi file tidak sesuai dengan ekstensi .svg. ${SUPPORTED}` }
    const check = checkSvg(buf)
    if (!check.ok) return { ok: false, error: `SVG ditolak: ${check.reason}` }
    let width: number | undefined
    let height: number | undefined
    try {
      const meta = await sharp(buf, { limitInputPixels: MAX_PIXELS }).metadata()
      width = meta.width
      height = meta.height
    } catch {
      // Dimensions are optional for SVG (e.g. viewBox-only files librsvg can't size).
    }
    return { ok: true, mime: 'image/svg+xml', ext: 'svg', width, height }
  }

  if (detected)
    return {
      ok: false,
      error: `Jenis file ${detected.ext.toUpperCase()} tidak didukung. ${SUPPORTED}`,
    }
  return {
    ok: false,
    error: declaredExt
      ? `Isi file tidak dikenali atau tidak sesuai dengan ekstensi .${declaredExt}. ${SUPPORTED}`
      : `Jenis file tidak dikenali. ${SUPPORTED}`,
  }
}
