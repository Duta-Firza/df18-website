import path from 'node:path'
import type { DriverName, StorageDriver } from './driver'
import { buildKey } from './keys'
import { repoRoot, createLocalDriver } from './local'
import { createS3Driver, s3OptionsFromEnv } from './s3'

/**
 * Private storage for files that must never be publicly reachable (ticket attachments). Same drivers
 * as media, but:
 *  - local: its own directory (PRIVATE_DIR, default `<repo>/storage/private`) that no route serves;
 *  - s3: its own bucket (S3_PRIVATE_BUCKET), which must not be public.
 * Files are only streamed by authorization-checked download routes.
 */
const globalForPrivate = globalThis as typeof globalThis & { __df18PrivateStorage?: StorageDriver }

export function privateStorageName(): DriverName {
  return (process.env.STORAGE_DRIVER || 'local').trim() === 's3' ? 's3' : 'local'
}

export function defaultPrivateDir(): string {
  return path.resolve(/*turbopackIgnore: true*/ repoRoot(), process.env.PRIVATE_DIR || 'storage/private')
}

const noPublicUrl = (driver: StorageDriver): StorageDriver => ({
  ...driver,
  publicUrl() {
    throw new Error('Private files have no public URL')
  },
})

export function getPrivateStorage(): StorageDriver {
  const name = privateStorageName()
  if (globalForPrivate.__df18PrivateStorage?.name !== name) {
    if (name === 's3') {
      const bucket = process.env.S3_PRIVATE_BUCKET
      if (!bucket) throw new Error('STORAGE_DRIVER=s3 requires S3_PRIVATE_BUCKET for private files')
      const options = s3OptionsFromEnv({ ...process.env, S3_BUCKET: bucket, S3_PUBLIC_URL: 'https://private.invalid' })
      globalForPrivate.__df18PrivateStorage = noPublicUrl(
        createS3Driver({ ...options, bucket, cacheControl: 'private, no-store' }),
      )
    } else {
      globalForPrivate.__df18PrivateStorage = noPublicUrl(createLocalDriver({ dir: defaultPrivateDir() }))
    }
  }
  return globalForPrivate.__df18PrivateStorage
}

/** `<prefix>/YYYY/MM/<id>-<sanitized filename>`, e.g. `tickets/2026/10/Xy…-log.txt`. */
export function buildPrivateKey(prefix: string, filename: string, id: string, date = new Date()): string {
  return `${prefix}/${buildKey(filename, id, date)}`
}
