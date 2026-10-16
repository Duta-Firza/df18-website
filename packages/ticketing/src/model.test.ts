import { describe, expect, it } from 'vitest'
import {
  canCustomerClose,
  canCustomerReopen,
  canCustomerReply,
  REOPEN_WINDOW_DAYS,
  shouldAutoClose,
  statusAfterCustomerReply,
  statusLabel,
  statusPatch,
} from './model'

const DAY = 86_400_000
const now = new Date('2026-10-16T10:00:00Z')
const ago = (days: number) => new Date(now.getTime() - days * DAY)

describe('ticket lifecycle', () => {
  it('customer replies reopen everything except a brand-new ticket', () => {
    expect(statusAfterCustomerReply('new')).toBe('new')
    expect(statusAfterCustomerReply('pending')).toBe('open')
    expect(statusAfterCustomerReply('resolved')).toBe('open')
    expect(statusAfterCustomerReply('closed')).toBe('open')
  })

  it('closed tickets accept replies only within the reopen window', () => {
    expect(canCustomerReply({ status: 'pending' }, now)).toBe(true)
    expect(canCustomerReply({ status: 'closed', closedAt: ago(REOPEN_WINDOW_DAYS - 1) }, now)).toBe(true)
    expect(canCustomerReply({ status: 'closed', closedAt: ago(REOPEN_WINDOW_DAYS + 1) }, now)).toBe(false)
    expect(canCustomerReopen({ status: 'resolved' }, now)).toBe(true)
    expect(canCustomerReopen({ status: 'open' }, now)).toBe(false)
    expect(canCustomerReopen({ status: 'closed', closedAt: ago(40) }, now)).toBe(false)
    expect(canCustomerClose({ status: 'closed' })).toBe(false)
  })

  it('status patches set and clear lifecycle timestamps', () => {
    expect(statusPatch('open', 'resolved', now)).toEqual({ status: 'resolved', resolvedAt: now, closedAt: null })
    expect(statusPatch('resolved', 'closed', now)).toEqual({ status: 'closed', closedAt: now })
    expect(statusPatch('closed', 'open', now)).toEqual({ status: 'open', resolvedAt: null, closedAt: null })
    expect(statusPatch('open', 'open', now)).toEqual({ status: 'open' })
  })

  it('auto-closes resolved tickets after 7 days', () => {
    expect(shouldAutoClose({ status: 'resolved', resolvedAt: ago(8) }, now)).toBe(true)
    expect(shouldAutoClose({ status: 'resolved', resolvedAt: ago(2) }, now)).toBe(false)
    expect(shouldAutoClose({ status: 'pending', resolvedAt: ago(8) }, now)).toBe(false)
  })

  it('labels differ per audience', () => {
    expect(statusLabel('pending', 'id', 'staff')).toBe('Menunggu pelanggan')
    expect(statusLabel('pending', 'en', 'customer')).toBe('Awaiting your reply')
  })
})
