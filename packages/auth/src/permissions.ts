import { createAccessControl } from 'better-auth/plugins/access'
import { defaultStatements } from 'better-auth/plugins/admin/access'

/**
 * Staff permissions. `user`/`session` come from the Better Auth admin plugin; the rest are DF18 modules.
 *   content   — pages, pillars, services, posts
 *   media     — media library
 *   settings  — site settings, navigation, partners, certifications, posture links, feed sources
 *   inbox     — contact-form inquiries
 *   ticket    — support tickets: read/write within the categories an agent belongs to; `assign` to
 *               others; `manage` = every category + categories, canned responses, shared views
 */
export const statement = {
  ...defaultStatements,
  content: ['read', 'write', 'publish', 'delete'],
  media: ['read', 'write', 'delete'],
  settings: ['read', 'write'],
  inbox: ['read', 'write'],
  ticket: ['read', 'write', 'assign', 'manage'],
  audit: ['read'],
  analytics: ['read'],
} as const

export const ac = createAccessControl(statement)

const all = <K extends keyof typeof statement>(key: K) => [...statement[key]] as (typeof statement)[K][number][]

export const roles = {
  super_admin: ac.newRole({
    user: all('user'),
    session: all('session'),
    content: all('content'),
    media: all('media'),
    settings: all('settings'),
    inbox: all('inbox'),
    ticket: all('ticket'),
    audit: all('audit'),
    analytics: all('analytics'),
  }),
  admin: ac.newRole({
    user: ['create', 'list', 'set-role', 'ban', 'delete', 'set-password', 'get', 'update'],
    session: ['list', 'revoke', 'delete'],
    content: all('content'),
    media: all('media'),
    settings: all('settings'),
    inbox: all('inbox'),
    ticket: all('ticket'),
    audit: ['read'],
    analytics: ['read'],
  }),
  editor: ac.newRole({
    content: ['read', 'write', 'publish'],
    media: ['read', 'write'],
    settings: ['read'],
    inbox: ['read'],
    analytics: ['read'],
  }),
  agent: ac.newRole({
    content: ['read'],
    inbox: ['read', 'write'],
    ticket: ['read', 'write'],
  }),
}

export type StaffRole = keyof typeof roles
export const staffRoles = Object.keys(roles) as StaffRole[]
export type Permission = { [K in keyof typeof statement]?: (typeof statement)[K][number][] }

export const roleLabels: Record<StaffRole, { id: string; en: string }> = {
  super_admin: { id: 'Super Admin', en: 'Super admin' },
  admin: { id: 'Admin', en: 'Admin' },
  editor: { id: 'Editor', en: 'Editor' },
  agent: { id: 'Agent Support', en: 'Support agent' },
}

/** Local permission check (no database round-trip). */
export function can(role: string | null | undefined, permission: Permission): boolean {
  const r = roles[(role ?? '') as StaffRole]
  return r ? r.authorize(permission).success : false
}
