import { roleLabels } from '@df18/auth/permissions'
import { listStaffSessions } from '@df18/db/admin'
import type { Metadata } from 'next'
import { ProfileForms } from '@/components/profile/profile-forms'
import { PageHeader } from '@/components/ui/card'
import { getSession, requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Profil & keamanan' }

export default async function ProfilePage() {
  const staff = await requireStaff()
  const [sessions, current] = await Promise.all([listStaffSessions(staff.id), getSession()])
  return (
    <>
      <PageHeader title="Profil & keamanan" description={`${staff.email} · ${roleLabels[staff.role]?.id ?? staff.role}`} />
      <ProfileForms
        name={staff.name}
        email={staff.email}
        sessions={sessions.map((s) => ({ ...s, current: s.id === current?.session.id }))}
      />
    </>
  )
}
