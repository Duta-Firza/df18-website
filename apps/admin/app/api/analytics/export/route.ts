import { dimLabels, wibDay } from '@df18/analytics'
import { exportCsv } from '@df18/analytics/queries'
import { can, type StaffRole } from '@df18/auth/permissions'
import { recordAudit } from '@df18/db/admin'
import type { NextRequest } from 'next/server'
import { actorFor, getSession } from '@/lib/auth'
import { isBreakdownDim, parseAnalyticsQuery } from '@/lib/analytics-query'

const fail = (status: number, message: string) =>
  new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  })

/**
 * CSV export of visitor analytics: `?kind=daily` (totals per day) or a breakdown dimension (`page`,
 * `referrer`, `country`, … up to 500 rows), for `?from=YYYY-MM-DD&to=YYYY-MM-DD` (WIB, max. 366 days)
 * or `?period=7d|…`, optionally `site` and `locale`. Same gate as the ticket export: signed in, not
 * banned, 2FA, analytics:read. Formula-like cells are neutralised by `exportCsv`.
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) return fail(401, 'Sesi Anda berakhir. Silakan masuk kembali.')
  const user = session.user as typeof session.user & { role?: string; banned?: boolean; twoFactorEnabled?: boolean }
  if (user.banned) return fail(403, 'Akun Anda dinonaktifkan.')
  if (!user.twoFactorEnabled) return fail(403, 'Aktifkan autentikasi dua faktor terlebih dahulu.')
  if (!can(user.role, { analytics: ['read'] })) return fail(403, 'Anda tidak memiliki izin mengekspor statistik pengunjung.')

  const params = request.nextUrl.searchParams
  const kind = params.get('kind') ?? 'daily'
  if (kind !== 'daily' && !isBreakdownDim(kind)) return fail(400, 'Jenis ekspor tidak dikenal.')
  const { query, error } = parseAnalyticsQuery(params, wibDay(new Date()))
  if (error) return fail(400, error)

  const { range, scope } = query
  const { csv, rows } = await exportCsv(kind, range, scope)
  const role = (user.role ?? 'editor') as StaffRole
  const actor = await actorFor({ id: user.id, email: user.email, name: user.name, role, twoFactorEnabled: true })
  await recordAudit(actor, 'analytics.export', { type: 'analytics', label: `Ekspor CSV ${kind === 'daily' ? 'harian' : dimLabels[kind]}` }, {
    kind,
    from: range.from,
    to: range.to,
    days: query.days,
    site: scope.site,
    locale: scope.locale,
    rows,
  })

  const scopePart = [scope.site !== '*' ? scope.site : '', scope.locale !== '*' ? scope.locale : ''].filter(Boolean).map((s) => `-${s}`).join('')
  const filename = `analitik-${kind}${scopePart}-${range.from.replace(/-/g, '')}-${range.to.replace(/-/g, '')}.csv`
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
