'use server'

import { deleteStaffSessions, recordAudit } from '@df18/db/admin'
import { getSession } from '@/lib/auth'
import { runAction } from './helpers'

/** End one of my sessions, or all except the current one. */
export async function revokeMySessionsAction(target: { only?: string; others?: boolean }) {
  return runAction({}, async ({ actor }) => {
    const current = (await getSession())?.session.id
    if (target.only && target.only === current) throw new Error('Gunakan Keluar untuk mengakhiri sesi ini.')
    const count = await deleteStaffSessions(actor.id, target.others ? { except: current } : { only: target.only })
    await recordAudit(actor, 'profile.revoke-sessions', { type: 'user', id: actor.id, label: actor.email }, { count })
    return { data: undefined, message: count ? `${count} sesi diakhiri.` : 'Tidak ada sesi lain.' }
  })
}
