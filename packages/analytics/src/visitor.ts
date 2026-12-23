import { createHash, randomBytes } from 'node:crypto'
import { connectDb } from '@df18/db'
import { AnalyticsSaltModel } from '@df18/db/models'
import { addDays, wibDay, wibDayStart } from './time'

/**
 * Pseudonymous visitor id without cookies: hash(salt of the day, IP, user agent). The salt is random
 * per WIB day and deleted 48 hours after the day starts, so ids can't be linked across days or traced
 * back to an IP afterwards. The IP itself is never stored.
 */
const globalForSalt = globalThis as typeof globalThis & { __df18Salts?: Map<string, string> }
const salts = (globalForSalt.__df18Salts ??= new Map())

export async function dailySalt(now = new Date()): Promise<string> {
  const day = wibDay(now)
  const cached = salts.get(day)
  if (cached) return cached
  await connectDb()
  const doc = await AnalyticsSaltModel.findOneAndUpdate(
    { _id: day },
    { $setOnInsert: { salt: randomBytes(32).toString('hex'), expiresAt: wibDayStart(addDays(day, 2)) } },
    { upsert: true, returnDocument: 'after', lean: true },
  )
  const salt = String(doc!.salt)
  salts.clear()
  salts.set(day, salt)
  return salt
}

export const visitorId = (salt: string, ip: string, ua: string) =>
  createHash('sha256').update(`${salt}\u0000${ip}\u0000${ua}`).digest('hex').slice(0, 16)
