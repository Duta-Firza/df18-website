import {
  createChallenge,
  randomInt,
  verifySolution,
  type Challenge,
  type Solution,
} from 'altcha-lib'
import { deriveKey } from 'altcha-lib/algorithms/sha'

/**
 * Self-hosted ALTCHA proof-of-work captcha (no third-party service, no cookies).
 * SHA-256 with a random counter keeps solving under ~1 s on phones; combined with rate limiting
 * and replay protection this is enough friction for public forms.
 */
const ALGORITHM = 'SHA-256'
const TTL_MS = 10 * 60 * 1000

function secrets() {
  const secret = process.env.ALTCHA_HMAC_KEY
  if (!secret || secret.length < 32)
    throw new Error('ALTCHA_HMAC_KEY must be set (at least 32 characters)')
  return { hmacSignatureSecret: secret, hmacKeySignatureSecret: `${secret}:key` }
}

export async function createCaptchaChallenge(): Promise<Challenge> {
  return createChallenge({
    algorithm: ALGORITHM,
    cost: 1,
    counter: randomInt(20_000, 80_000),
    deriveKey,
    expiresAt: new Date(Date.now() + TTL_MS),
    ...secrets(),
  })
}

export type CaptchaResult =
  { ok: true; id: string; expiresAt: Date } | { ok: false; reason: string }

/**
 * Verify the base64 payload posted by the widget. The caller must still record `id` as spent
 * (replay protection) before accepting the submission.
 */
export async function verifyCaptcha(payload: string | null | undefined): Promise<CaptchaResult> {
  if (!payload) return { ok: false, reason: 'missing' }
  let parsed: { challenge: Challenge; solution: Solution }
  try {
    parsed = JSON.parse(Buffer.from(payload, 'base64').toString('utf8'))
  } catch {
    return { ok: false, reason: 'malformed' }
  }
  if (!parsed?.challenge?.parameters || !parsed.solution) return { ok: false, reason: 'malformed' }
  const result = await verifySolution({
    challenge: parsed.challenge,
    solution: parsed.solution,
    deriveKey,
    ...secrets(),
  })
  if (!result.verified) return { ok: false, reason: result.expired ? 'expired' : 'invalid' }
  const expires = parsed.challenge.parameters.expiresAt
  return {
    ok: true,
    id: parsed.challenge.signature ?? parsed.challenge.parameters.nonce,
    expiresAt: new Date(typeof expires === 'number' ? expires * 1000 : Date.now() + TTL_MS),
  }
}
