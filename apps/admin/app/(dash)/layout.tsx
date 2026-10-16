import { can, roleLabels } from '@df18/auth/permissions'
import { getDashboardSummary } from '@df18/db/admin'
import { staffScope, ticketCounts } from '@df18/ticketing/queries'
import { navigation } from '@/components/shell/nav'
import { Sidebar } from '@/components/shell/sidebar'
import { UserMenu } from '@/components/shell/user-menu'
import { requireStaff } from '@/lib/auth'
import { WEB_URL } from '@/lib/env'

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff()
  const groups = navigation
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.permission || can(staff.role, i.permission)) }))
    .filter((g) => g.items.length)
  const [summary, tickets] = await Promise.all([
    can(staff.role, { inbox: ['read'] }) ? getDashboardSummary() : null,
    // Badge: tickets whose customer is waiting for an answer, within the staff member's categories.
    can(staff.role, { ticket: ['read'] }) ? staffScope(staff).then((scope) => (scope.all || scope.categoryIds.length ? ticketCounts(scope, staff.id) : null)) : null,
  ])
  return (
    <div className="min-h-dvh">
      <Sidebar groups={groups} badges={{ '/inbox': summary?.counts.newInquiries ?? 0, '/tickets': tickets?.awaiting ?? 0 }} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-end gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur sm:px-6">
          <UserMenu name={staff.name} email={staff.email} roleLabel={roleLabels[staff.role]?.id ?? staff.role} webUrl={WEB_URL} />
        </header>
        <main id="main" className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
