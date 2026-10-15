import { Schema } from 'mongoose'
import { defineModel } from './util'

/** Fixed-window rate-limit counters; documents expire with their window. */
export const RateLimitModel = defineModel(
  'RateLimit',
  new Schema(
    {
      _id: { type: String },
      count: { type: Number, default: 0 },
      expiresAt: { type: Date, required: true },
    },
    { versionKey: false },
  ).index({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  'rate_limits',
)

/** Spent ALTCHA challenges (replay protection) until they would have expired anyway. */
export const AltchaUsedModel = defineModel(
  'AltchaUsed',
  new Schema(
    { _id: { type: String }, expiresAt: { type: Date, required: true } },
    { versionKey: false },
  ).index({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  'altcha_used',
)
