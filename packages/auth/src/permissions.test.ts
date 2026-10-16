import { describe, expect, it } from 'vitest'
import { can } from './permissions'

describe('staff role permissions', () => {
  it('super admin can do everything', () => {
    expect(can('super_admin', { user: ['delete', 'set-role'], settings: ['write'], audit: ['read'] })).toBe(true)
  })
  it('admin manages users and settings but not impersonation', () => {
    expect(can('admin', { user: ['create', 'ban', 'set-role'], settings: ['write'], content: ['publish'] })).toBe(true)
    expect(can('admin', { user: ['impersonate'] })).toBe(false)
  })
  it('editor edits and publishes content but cannot manage users, settings or delete content', () => {
    expect(can('editor', { content: ['write', 'publish'], media: ['write'] })).toBe(true)
    expect(can('editor', { content: ['delete'] })).toBe(false)
    expect(can('editor', { settings: ['write'] })).toBe(false)
    expect(can('editor', { user: ['list'] })).toBe(false)
    expect(can('editor', { audit: ['read'] })).toBe(false)
  })
  it('agent only handles inbox and tickets', () => {
    expect(can('agent', { inbox: ['write'], ticket: ['write'] })).toBe(true)
    expect(can('agent', { content: ['write'] })).toBe(false)
    expect(can('agent', { media: ['read'] })).toBe(false)
  })
  it('only admins assign tickets to others and manage ticket setup; editors have no ticket access', () => {
    expect(can('agent', { ticket: ['assign'] })).toBe(false)
    expect(can('agent', { ticket: ['manage'] })).toBe(false)
    expect(can('admin', { ticket: ['read', 'write', 'assign', 'manage'] })).toBe(true)
    expect(can('editor', { ticket: ['read'] })).toBe(false)
  })
  it('unknown or missing roles have no access', () => {
    expect(can(undefined, { content: ['read'] })).toBe(false)
    expect(can('user', { content: ['read'] })).toBe(false)
  })
})
