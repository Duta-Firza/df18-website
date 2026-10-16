export type DriverName = 'local' | 's3'

export type StoredObject = {
  body: ReadableStream<Uint8Array> | Buffer
  contentType?: string
  size?: number
}

/**
 * Where uploaded media bytes live. Keys are validated by every driver (see keys.ts); metadata lives
 * in MongoDB (`media` collection).
 */
export interface StorageDriver {
  readonly name: DriverName
  put(key: string, body: Buffer, contentType: string): Promise<void>
  /** null when the object does not exist. */
  get(key: string): Promise<StoredObject | null>
  /** Idempotent: deleting a missing key is not an error. */
  delete(key: string): Promise<void>
  /** URL stored in content. Local files use a relative `/media/<key>` so content survives domain changes. */
  publicUrl(key: string): string
}
