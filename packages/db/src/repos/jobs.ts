import { connectDb } from '../connection'
import { JobLockModel } from '../models'

/**
 * Run `fn` only if no other instance holds the lock for `name`. The lock expires after `ttlSeconds`
 * so a crashed runner can't block the job forever.
 */
export async function withJobLock<T>(name: string, ttlSeconds: number, fn: () => Promise<T>): Promise<T | null> {
  await connectDb()
  const owner = `${process.pid}-${Math.random().toString(36).slice(2)}`
  const now = new Date()
  try {
    await JobLockModel.findOneAndUpdate(
      { _id: name, expiresAt: { $lt: now } },
      { $set: { owner, expiresAt: new Date(now.getTime() + ttlSeconds * 1000) } },
      { upsert: true },
    )
  } catch (error) {
    // Duplicate key → someone else holds a live lock.
    if ((error as { code?: number }).code === 11000) return null
    throw error
  }
  const lock = await JobLockModel.findById(name).lean()
  if (lock?.owner !== owner) return null
  try {
    return await fn()
  } finally {
    await JobLockModel.deleteOne({ _id: name, owner })
  }
}
