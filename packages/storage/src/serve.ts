import { getStorage, storageDriverName } from './index'
import { isValidKey } from './keys'
import { contentTypeForKey } from './mime'

/**
 * Locked-down CSP for files opened directly: an SVG can't run script or load anything external, and
 * `sandbox` gives the document an opaque origin (browsers' PDF viewers still render under it).
 */
const FILE_CSP = "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox"

const notFound = () =>
  new Response('Not found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })

/**
 * GET handler body for `/media/[...key]` (web and admin). Only the local driver serves files from the
 * app; with S3 the stored URLs point at S3_PUBLIC_URL, so this answers 404.
 */
export async function serveMedia(segments: string[] | undefined): Promise<Response> {
  const key = (segments ?? []).join('/')
  if (!isValidKey(key)) return notFound()
  const contentType = contentTypeForKey(key)
  if (!contentType) return notFound()
  if (storageDriverName() !== 'local') return notFound()
  const object = await getStorage().get(key)
  if (!object) return notFound()

  const headers = new Headers({
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Content-Security-Policy': FILE_CSP,
    'Content-Disposition': 'inline',
  })
  if (object.size !== undefined) headers.set('Content-Length', String(object.size))
  const body = Buffer.isBuffer(object.body) ? new Uint8Array(object.body) : object.body
  return new Response(body, { status: 200, headers })
}
