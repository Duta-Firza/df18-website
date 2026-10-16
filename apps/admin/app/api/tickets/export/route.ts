import { can, type StaffRole } from '@df18/auth/permissions'
import { recordAudit } from '@df18/db/admin'
import { staffScope } from '@df18/ticketing/queries'
import { exportTicketsCsv } from '@df18/ticketing/reports'
import type { NextRequest } from 'next/server'
import { actorFor, getSession } from '@/lib/auth'
import { parseReportPeriod } from '@/lib/report-period'

const fail = (status: number, message: string) =>
  new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })

/**
 * CSV export of the tickets created in a period (`?from=YYYY-MM-DD&to=YYYY-MM-DD`, WIB, max. 366
 * days; or `?period=7|30|90`). Same gate as attachments: signed in, not banned, 2FA, ticket:read;
 * agents only get their categories. Formula-like cells are neutralised by `exportTicketsCsv`.
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) return fail(401, 'Sesi Anda berakhir. Silakan masuk kembali.')
  const user = session.user as typeof session.user & { role?: string; banned?: boolean; twoFactorEnabled?: boolean }
  if (user.banned) return fail(403, 'Akun Anda dinonaktifkan.')
  if (!user.twoFactorEnabled) return fail(403, 'Aktifkan autentikasi dua faktor terlebih dahulu.')
  if (!can(user.role, { ticket: ['read'] })) return fail(403, 'Anda tidak memiliki izin mengekspor tiket.')

  const { period, error } = parseReportPeriod(request.nextUrl.searchParams)
  if (error) return fail(400, error)
  const scope = await staffScope({ id: user.id, role: user.role ?? '' })
  if (!scope.all && !scope.categoryIds.length) return fail(403, 'Anda belum menangani kategori tiket mana pun.')

  const { csv, count } = await exportTicketsCsv(scope, { from: period.from, to: period.to })
  const role = (user.role ?? 'editor') as StaffRole
  const actor = await actorFor({ id: user.id, email: user.email, name: user.name, role, twoFactorEnabled: true })
  await recordAudit(actor, 'ticket.export', { type: 'ticket', label: 'Ekspor CSV' }, {
    from: period.fromDate,
    to: period.toDate,
    days: period.days,
    count,
    scope: scope.all ? 'all' : scope.categoryIds,
  })

  const filename = `tiket-${period.fromDate.replace(/-/g, '')}-${period.toDate.replace(/-/g, '')}.csv`
  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
