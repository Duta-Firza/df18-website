/**
 * Creates collections and syncs indexes for every model.
 * Run: pnpm db:migrate
 */
import mongoose from 'mongoose'
import { connectDb, disconnectDb } from '../connection'
import '../models'
import { revalidateWeb } from '@df18/security/revalidate'
import { dataMigrations } from './data-migrations'

await connectDb()
for (const model of Object.values(mongoose.models)) {
  await model.createCollection().catch(() => undefined)
  const dropped = await model.syncIndexes()
  const indexes = await model.listIndexes()
  console.log(
    `${model.collection.collectionName.padEnd(16)} ${indexes.length} indexes${dropped.length ? ` (dropped: ${dropped.join(', ')})` : ''}`,
  )
}
const tags = new Set<string>()
for (const step of dataMigrations) {
  const result = await step.run()
  console.log(`data: ${step.name} — ${result?.message ?? 'up to date'}`)
  for (const tag of result?.tags ?? []) tags.add(tag)
}
// Cached pages must not outlive content changed here (the data cache can survive deploys).
if (tags.size) {
  const ok = await revalidateWeb([...tags]).catch(() => false)
  console.log(
    ok
      ? `revalidated: ${[...tags].join(' ')}`
      : `site not reachable — once it runs: pnpm revalidate ${[...tags].join(' ')}`,
  )
}
await disconnectDb()
