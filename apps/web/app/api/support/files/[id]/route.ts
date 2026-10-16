import { isPreviewableImage } from '@df18/ticketing'
import { getCustomerFile } from '@df18/ticketing/queries'
import { readTicketFile } from '@df18/ticketing/service'
import type { NextRequest } from 'next/server'
import { ticketAccess } from '@/lib/support/access'
import { contentDisposition } from '@/lib/support/download'

/** One answer for missing, internal and forbidden files alike. */
const notFound = () =>
  new Response('Not found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })

/**
 * Ticket attachment download for customers and guests. The file must belong to a ticket this browser
 * may open (owner account or grant) and must not be attached to an internal note. Files are always
 * downloads, except raster images with `?inline=1`, which open in a sandboxed, script-free document.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/api/support/files/[id]'>) {
  const { id } = await ctx.params
  try {
    const file = await getCustomerFile(id)
    if (!file) return notFound()
    const access = await ticketAccess({ id: file.ticketId })
    if (!access) return notFound()
    const object = await readTicketFile({ key: file.key })
    if (!object) return notFound()

    const inline =
      request.nextUrl.searchParams.get('inline') === '1' && isPreviewableImage(file.mime)
    const headers = new Headers({
      'Content-Type': inline ? file.mime : 'application/octet-stream',
      'Content-Disposition': contentDisposition(file.filename, inline ? 'inline' : 'attachment'),
      'X-Content-Type-Options': 'nosniff',
      // Browsers style their own image viewer inline; nothing can run in either document.
      'Content-Security-Policy': inline
        ? "default-src 'none'; style-src 'unsafe-inline'; sandbox"
        : "default-src 'none'; sandbox",
      'Cache-Control': 'private, no-store',
      'Cross-Origin-Resource-Policy': 'same-origin',
    })
    const size = object.size ?? file.size
    if (size !== undefined) headers.set('Content-Length', String(size))
    const body = Buffer.isBuffer(object.body) ? new Uint8Array(object.body) : object.body
    return new Response(body, { status: 200, headers })
  } catch (error) {
    console.error('[support] file download failed', error)
    return notFound()
  }
}
