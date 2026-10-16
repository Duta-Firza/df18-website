import type { DriverName, StorageDriver } from './driver'
import { assertValidKey } from './keys'
import { createLocalDriver } from './local'
import { createS3Driver, s3OptionsFromEnv } from './s3'

export type { DriverName, StorageDriver, StoredObject } from './driver'
export { assertValidKey, buildKey, InvalidKeyError, isValidKey, sanitizeFilename } from './keys'
export { contentTypeForKey, extensionOf, MEDIA_TYPES } from './mime'
export { createLocalDriver } from './local'
export { createS3Driver } from './s3'

const globalForStorage = globalThis as typeof globalThis & { __df18Storage?: StorageDriver }

/** Configured driver: STORAGE_DRIVER=local (default, files under MEDIA_DIR) or s3. */
export function storageDriverName(): DriverName {
  const name = (process.env.STORAGE_DRIVER || 'local').trim()
  if (name !== 'local' && name !== 's3')
    throw new Error(`Unknown STORAGE_DRIVER "${name}" (use local or s3)`)
  return name
}

export function getStorage(): StorageDriver {
  const name = storageDriverName()
  if (globalForStorage.__df18Storage?.name !== name) {
    globalForStorage.__df18Storage =
      name === 's3' ? createS3Driver(s3OptionsFromEnv()) : createLocalDriver()
  }
  return globalForStorage.__df18Storage
}

/**
 * Public URL of a stored media record, by the driver it was stored with (records keep working when
 * the configured driver changes).
 */
export function mediaUrl({ driver, key }: { driver: string; key: string }): string {
  if (driver === 's3') {
    const base = (process.env.S3_PUBLIC_URL ?? '').replace(/\/+$/, '')
    return `${base}/${assertValidKey(key)}`
  }
  return `/media/${assertValidKey(key)}`
}
