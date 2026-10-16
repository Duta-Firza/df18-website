import { can } from '@df18/auth/permissions'
import { isPreviewableImage } from '@df18/ticketing'
import { getStaffFile, staffScope } from '@df18/ticketing/queries'
import { readTicketFile } from '@df18/ticketing/service'
import type { NextRequest } from 'next/server'
import { getSession } from '@/lib/auth'

const fail = (status: number, message: string) =>
  new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })

/** `attachment; filename="ascii"; filename*=UTF-8''…` (RFC 6266 / RFC 5987). */
function disposition(type: 'attachment' | 'inline', filename: string) {
  const ascii = filename.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_') || 'file'
  const encoded = encodeURIComponent(filename).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encoded}`
}

/**
 * Ticket attachment download for staff: signed in, not banned, 2FA, ticket:read, and the ticket's
 * category within the caller's scope (anything else is a 404). Always a download, except raster
 * images with `?inline=1` (thumbnails); the locked-down CSP covers files opened directly.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/api/tickets/files/[id]'>) {
  const session = await getSession()
  if (!session) return fail(401, 'Sesi Anda berakhir. Silakan masuk kembali.')
  const user = session.user as typeof session.user & { role?: string; banned?: boolean; twoFactorEnabled?: boolean }
  if (user.banned) return fail(403, 'Akun Anda dinonaktifkan.')
  if (!user.twoFactorEnabled) return fail(403, 'Aktifkan autentikasi dua faktor terlebih dahulu.')
  if (!can(user.role, { ticket: ['read'] })) return fail(403, 'Anda tidak memiliki izin membuka lampiran tiket.')

  const { id } = await ctx.params
  const file = await getStaffFile(await staffScope({ id: user.id, role: user.role ?? '' }), id)
  if (!file) return fail(404, 'Lampiran tidak ditemukan.')
  const object = await readTicketFile(file)
  if (!object) return fail(404, 'Lampiran tidak ditemukan.')

  const inline = request.nextUrl.searchParams.get('inline') === '1' && isPreviewableImage(file.mime)
  const headers = new Headers({
    'Content-Type': file.mime || 'application/octet-stream',
    'Content-Disposition': disposition(inline ? 'inline' : 'attachment', file.filename),
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cache-Control': 'private, no-store',
  })
  const size = object.size ?? file.size
  if (size !== undefined) headers.set('Content-Length', String(size))
  const body = Buffer.isBuffer(object.body) ? new Uint8Array(object.body) : object.body
  return new Response(body, { status: 200, headers })
}
