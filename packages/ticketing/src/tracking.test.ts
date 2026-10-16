import { describe, expect, it } from 'vitest'
import { encodeGrants, addGrant, decodeGrants } from './grants'
import {
  accessParam,
  accessToken,
  generateTrackingId,
  isTrackingId,
  normalizeTrackingId,
  parseAccessParam,
  verifyAccessToken,
} from './tracking'

const secret = 'x'.repeat(40)
const id = '6ad10bb9d46fb5ed70bab540'

describe('tracking ids', () => {
  it('generates canonical ids', () => {
    for (let i = 0; i < 200; i++) expect(isTrackingId(generateTrackingId())).toBe(true)
  })

  it('normalizes what people type', () => {
    expect(normalizeTrackingId(' df-7k3m-9qx2 ')).toBe('DF-7K3M-9QX2')
    expect(normalizeTrackingId('7K3M9QX2')).toBe('DF-7K3M-9QX2')
    expect(normalizeTrackingId('DF-7K3M-9QXO')).toBe('DF-7K3M-9QX0')
    expect(normalizeTrackingId('DF12-3456')).toBe('DF-DF12-3456')
    expect(normalizeTrackingId('DF-7K3M-9QU2')).toBeNull()
    expect(normalizeTrackingId('DF-7K3M')).toBeNull()
    expect(normalizeTrackingId(42)).toBeNull()
  })
})

describe('access tokens', () => {
  it('verify for the right ticket and version only', () => {
    const token = accessToken(secret, id, 1)
    expect(verifyAccessToken(secret, id, 1, token)).toBe(true)
    expect(verifyAccessToken(secret, id, 2, token)).toBe(false)
    expect(verifyAccessToken(secret, '6ad10bb9d46fb5ed70bab541', 1, token)).toBe(false)
    expect(verifyAccessToken('y'.repeat(40), id, 1, token)).toBe(false)
    expect(verifyAccessToken(secret, id, 1, token.slice(1))).toBe(false)
  })

  it('round-trips the link parameter', () => {
    const token = accessToken(secret, id, 3)
    expect(parseAccessParam(accessParam('DF-7K3M-9QX2', token))).toEqual({ trackingId: 'DF-7K3M-9QX2', token })
    expect(parseAccessParam('DF-7K3M-9QX2.short')).toBeNull()
    expect(parseAccessParam('nonsense')).toBeNull()
  })
})

describe('guest grants cookie', () => {
  it('round-trips and rejects tampering or expiry', () => {
    const value = encodeGrants(secret, [id])
    expect(decodeGrants(secret, value)).toEqual([id])
    const [data, sig] = value.split('.')
    const forged = Buffer.from(JSON.stringify({ t: ['6ad10bb9d46fb5ed70bab541'], exp: 9e9 })).toString('base64url')
    expect(decodeGrants(secret, `${forged}.${sig}`)).toEqual([])
    expect(decodeGrants(secret, `${data}.x${sig!.slice(1)}`)).toEqual([])
    expect(decodeGrants('z'.repeat(40), value)).toEqual([])
    expect(decodeGrants(secret, value, Date.now() + 31 * 86_400_000)).toEqual([])
    expect(decodeGrants(secret, undefined)).toEqual([])
  })

  it('keeps the newest grants first without duplicates', () => {
    expect(addGrant(['a', 'b'], 'b')).toEqual(['b', 'a'])
    expect(addGrant(Array.from({ length: 25 }, (_, i) => String(i)), 'new')).toHaveLength(20)
  })
})
