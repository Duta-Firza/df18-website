import 'server-only'
import type { Permission } from '@df18/auth/permissions'
import type { Actor } from '@df18/db/admin'
import { revalidateWeb } from '@df18/security/revalidate'
import { unstable_rethrow } from 'next/navigation'
import { z, ZodError } from 'zod'

// Validation messages in Indonesian for every admin action.
z.config(z.locales.id())
import { actorFor, requireStaff, type Staff } from '@/lib/auth'

export type ActionResult<T = undefined> =
  | { ok: true; data: T; message?: string; revalidated?: boolean }
  | { ok: false; error: string; fieldErrors?: Record<string, string> }

/** Expected, user-facing failure: returned as-is (not logged); `fields` marks form fields. */
export class ActionError extends Error {
  constructor(
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message)
    this.name = 'ActionError'
  }
}

/** Zod issues → `{ "items.0.title.id": "message" }` for SchemaForm. */
export function fieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) out[issue.path.join('.')] ??= issue.message
  return out
}

/**
 * Standard wrapper for admin server actions: permission check (redirects if missing), actor for audit,
 * error normalisation, and optional public-site cache invalidation.
 */
export async function runAction<T>(
  permission: Permission,
  fn: (ctx: { staff: Staff; actor: Actor }) => Promise<{ data: T; tags?: string[]; message?: string }>,
): Promise<ActionResult<T>> {
  const staff = await requireStaff(permission)
  const actor = await actorFor(staff)
  try {
    const { data, tags, message } = await fn({ staff, actor })
    const revalidated = tags?.length ? await revalidateWeb(tags) : undefined
    return { ok: true, data, message, revalidated }
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ZodError) {
      return { ok: false, error: 'Periksa kembali isian yang ditandai.', fieldErrors: fieldErrors(error) }
    }
    if (error instanceof ActionError) return { ok: false, error: error.message, fieldErrors: error.fields }
    console.error('[admin action]', error)
    return { ok: false, error: error instanceof Error ? error.message : 'Terjadi kesalahan.' }
  }
}
