import 'server-only'
import { can, roleLabels, type StaffRole } from '@df18/auth/permissions'
import { listStaffMembers } from '@df18/ticketing/queries'
import type { AgentOption } from '@/components/tickets/category-form'

/** Staff who can read tickets (agents first; admins are listed but see every category anyway). */
export async function agentOptions(): Promise<AgentOption[]> {
  const members = await listStaffMembers()
  return members
    .filter((m) => can(m.role, { ticket: ['read'] }))
    .map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      role: m.role,
      roleLabel: roleLabels[m.role as StaffRole]?.id ?? m.role,
      seesAll: can(m.role, { ticket: ['manage'] }),
      banned: m.banned,
    }))
    .sort((a, b) => Number(a.seesAll) - Number(b.seesAll) || a.name.localeCompare(b.name, 'id'))
}
