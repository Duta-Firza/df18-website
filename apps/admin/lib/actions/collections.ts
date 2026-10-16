'use server'

import { collections, deleteCollectionItem, recordAudit, saveCollectionItem, type CollectionName } from '@df18/db/admin'
import { refreshFeeds } from '@df18/jobs'
import { collectionMeta, isCollection } from '@/lib/collections'
import { idText } from '@/lib/format'
import { runAction } from './helpers'

function meta(name: string) {
  if (!isCollection(name)) throw new Error('Koleksi tidak dikenal')
  return collectionMeta[name]
}

export async function saveCollectionAction(name: CollectionName, id: string | null, input: unknown) {
  const m = meta(name)
  return runAction(m.write, async ({ actor }) => {
    const saved = await saveCollectionItem(name, id, input, actor)
    const label = idText((saved.data as { name?: unknown }).name) || saved.id
    await recordAudit(actor, `${name}.${id ? 'update' : 'create'}`, { type: name, id: saved.id, label })
    return { data: { id: saved.id }, tags: [...collections[name].tags], message: 'Tersimpan.' }
  })
}

export async function deleteCollectionAction(name: CollectionName, id: string) {
  const m = meta(name)
  return runAction(m.del, async ({ actor }) => {
    const before = await deleteCollectionItem(name, id, actor)
    await recordAudit(actor, `${name}.delete`, { type: name, id, label: idText((before as { name?: unknown } | null)?.name) || id })
    return { data: undefined, tags: [...collections[name].tags], message: 'Dihapus.' }
  })
}

/** Fetch every active feed now (instead of waiting for the worker). */
export async function refreshFeedsAction() {
  return runAction({ settings: ['write'] }, async ({ actor }) => {
    const results = await refreshFeeds()
    await recordAudit(actor, 'feeds.refresh', { type: 'feeds' }, results)
    const failed = results.filter((r) => r.status === 'error').length
    return { data: results, tags: ['feeds'], message: failed ? `${failed} sumber gagal diambil.` : 'Semua feed diperbarui.' }
  })
}
