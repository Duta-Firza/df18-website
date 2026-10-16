import mongoose from 'mongoose'
import { connectDb } from '../../connection'

const oid = (id: string) => (mongoose.isValidObjectId(id) ? new mongoose.Types.ObjectId(id) : id)

/**
 * Force a staff member to re-enrol 2FA (lost device): clears their TOTP secret and backup codes and
 * ends their sessions. Better Auth has no admin endpoint for this, so it works on its collections.
 */
export async function resetStaffTwoFactor(userId: string) {
  await connectDb()
  const db = mongoose.connection.db!
  const _id = oid(userId)
  await db.collection('staff_users').updateOne({ _id } as never, { $set: { twoFactorEnabled: false } })
  await db.collection('staff_two_factors').deleteMany({ userId: _id } as never)
  await db.collection('staff_sessions').deleteMany({ userId: _id } as never)
}

/** Last session activity per user, for the users table. */
export async function lastSeenByUser(): Promise<Record<string, string>> {
  await connectDb()
  const rows = await mongoose.connection
    .db!.collection('staff_sessions')
    .aggregate<{ _id: unknown; at: Date }>([{ $group: { _id: '$userId', at: { $max: '$updatedAt' } } }])
    .toArray()
  return Object.fromEntries(rows.map((r) => [String(r._id), r.at.toISOString()]))
}

export type StaffSession = { id: string; createdAt: string; updatedAt: string; ip: string | null; userAgent: string | null }

/** A staff member's own sessions (metadata only — tokens never leave the server). */
export async function listStaffSessions(userId: string): Promise<StaffSession[]> {
  await connectDb()
  const rows = await mongoose.connection
    .db!.collection('staff_sessions')
    .find({ userId: oid(userId), expiresAt: { $gt: new Date() } } as never, { projection: { token: 0 } })
    .sort({ updatedAt: -1 })
    .toArray()
  return rows.map((r) => ({
    id: String(r._id),
    createdAt: (r.createdAt as Date).toISOString(),
    updatedAt: (r.updatedAt as Date).toISOString(),
    ip: (r.ipAddress as string) ?? null,
    userAgent: (r.userAgent as string) ?? null,
  }))
}

/** End one (or every other) session of the given user. */
export async function deleteStaffSessions(userId: string, { only, except }: { only?: string; except?: string }) {
  await connectDb()
  const filter: Record<string, unknown> = { userId: oid(userId) }
  if (only) filter._id = oid(only)
  if (except) filter._id = { $ne: oid(except) }
  const res = await mongoose.connection.db!.collection('staff_sessions').deleteMany(filter as never)
  return res.deletedCount
}
