/**
 * Creates collections and syncs indexes for every model.
 * Run: pnpm db:migrate
 */
import mongoose from 'mongoose'
import { connectDb, disconnectDb } from '../connection'
import '../models'

await connectDb()
for (const model of Object.values(mongoose.models)) {
  await model.createCollection().catch(() => undefined)
  const dropped = await model.syncIndexes()
  const indexes = await model.listIndexes()
  console.log(
    `${model.collection.collectionName.padEnd(16)} ${indexes.length} indexes${dropped.length ? ` (dropped: ${dropped.join(', ')})` : ''}`,
  )
}
await disconnectDb()
