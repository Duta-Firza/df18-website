import mongoose from 'mongoose'

const globalForDb = globalThis as typeof globalThis & { __df18Db?: Promise<typeof mongoose> }

/** Whether MongoDB is configured (MONGODB_URI + MONGODB_DB_NAME). */
export function isDbConfigured() {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_DB_NAME)
}

/**
 * Connect once per process (cached on globalThis so dev hot-reload doesn't open new pools).
 * The database name comes from MONGODB_DB_NAME, independent of the URI path.
 */
export function connectDb(): Promise<typeof mongoose> {
  if (!globalForDb.__df18Db) {
    const uri = process.env.MONGODB_URI
    const dbName = process.env.MONGODB_DB_NAME
    if (!uri || !dbName) {
      throw new Error('Database not configured: set MONGODB_URI and MONGODB_DB_NAME')
    }
    mongoose.set('strictQuery', true)
    globalForDb.__df18Db = mongoose
      .connect(uri, {
        dbName,
        // Indexes are created by `pnpm db:migrate`, not on every boot.
        autoIndex: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10_000,
      })
      .catch((error: unknown) => {
        globalForDb.__df18Db = undefined
        throw error
      })
  }
  return globalForDb.__df18Db
}

export async function disconnectDb() {
  if (globalForDb.__df18Db) {
    await mongoose.disconnect()
    globalForDb.__df18Db = undefined
  }
}
