import { connectDb } from '../connection'
import { AltchaUsedModel, RateLimitModel } from '../models'

/**
 * Fixed-window rate limit backed by MongoDB (works across instances).
 * Returns whether this hit is allowed.
 */
export async function hitRateLimit(
  key: string,
  { limit, windowSeconds }: { limit: number; windowSeconds: number },
) {
  await connectDb()
  const windowIndex = Math.floor(Date.now() / (windowSeconds * 1000))
  const resetAt = new Date((windowIndex + 1) * windowSeconds * 1000)
  const doc = await RateLimitModel.findOneAndUpdate(
    { _id: `${key}:${windowIndex}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: resetAt } },
    { upsert: true, returnDocument: 'after', lean: true },
  )
  const count = doc?.count ?? 1
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt }
}

/** Record a spent captcha challenge. Returns false if it was already used (replay). */
export async function consumeChallenge(id: string, expiresAt: Date): Promise<boolean> {
  await connectDb()
  try {
    await AltchaUsedModel.create({ _id: id, expiresAt })
    return true
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false
    throw error
  }
}
