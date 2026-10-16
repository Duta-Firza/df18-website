/** Queue URL helpers shared by the server page and the client filter bar. */

export type QueueFilterValues = {
  status: string
  priority: string
  category: string
  assignee: string
  awaiting: boolean
  q: string
  /** SLA quick filter: breached | at_risk. */
  sla: string
  sort: string
}

/** Defaults are left out of the URL so saved views and tabs compare cleanly. */
export function queueQuery(v: Partial<QueueFilterValues>) {
  const sp = new URLSearchParams()
  if (v.status && v.status !== 'active') sp.set('status', v.status)
  if (v.priority) sp.set('priority', v.priority)
  if (v.category) sp.set('category', v.category)
  if (v.assignee) sp.set('assignee', v.assignee)
  if (v.awaiting) sp.set('awaiting', '1')
  if (v.q?.trim()) sp.set('q', v.q.trim())
  if (v.sla) sp.set('sla', v.sla)
  if (v.sort && v.sort !== 'activity') sp.set('sort', v.sort)
  return sp.toString()
}

/** Normalise any stored query string (saved views) the same way. */
export const normalizeQuery = (query: string) => {
  const sp = new URLSearchParams(query.replace(/^\?/, ''))
  return queueQuery({
    status: sp.get('status') ?? '',
    priority: sp.get('priority') ?? '',
    category: sp.get('category') ?? '',
    assignee: sp.get('assignee') ?? '',
    awaiting: sp.get('awaiting') === '1',
    q: sp.get('q') ?? '',
    sla: sp.get('sla') ?? '',
    sort: sp.get('sort') ?? '',
  })
}
