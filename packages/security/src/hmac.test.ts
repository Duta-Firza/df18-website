import { describe, expect, it } from 'vitest'
import { signRequest, verifyRequest } from './hmac'

describe('hmac request signing', () => {
  const secret = 'x'.repeat(64)
  const body = JSON.stringify({ tags: ['pages'] })
  it('accepts a valid signature', () => {
    expect(verifyRequest(secret, signRequest(secret, body), body)).toBe(true)
  })
  it('rejects tampered body, wrong secret, missing header and stale timestamps', () => {
    const sig = signRequest(secret, body)
    expect(verifyRequest(secret, sig, body + ' ')).toBe(false)
    expect(verifyRequest('y'.repeat(64), sig, body)).toBe(false)
    expect(verifyRequest(secret, null, body)).toBe(false)
    expect(verifyRequest(undefined, sig, body)).toBe(false)
    const old = signRequest(secret, body, Date.now() - 10 * 60_000)
    expect(verifyRequest(secret, old, body)).toBe(false)
  })
})
