import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3'
import type { StorageDriver } from './driver'
import { assertValidKey } from './keys'

export type S3DriverOptions = {
  bucket: string
  region: string
  /** Custom endpoint for S3-compatible stores (Cloudflare R2, MinIO). */
  endpoint?: string
  forcePathStyle?: boolean
  accessKeyId?: string
  secretAccessKey?: string
  /** Public base URL the bucket is served from (CDN or bucket website), without a trailing slash. */
  publicUrl: string
  /** Cache-Control stored on objects (default: public and immutable, for media). */
  cacheControl?: string
  /** Inject a client (tests). */
  client?: S3Client
}

export function s3OptionsFromEnv(env: NodeJS.ProcessEnv = process.env): S3DriverOptions {
  const missing = ['S3_BUCKET', 'S3_PUBLIC_URL'].filter((name) => !env[name])
  if (!env.S3_REGION && !env.S3_ENDPOINT) missing.push('S3_REGION')
  if (missing.length) throw new Error(`STORAGE_DRIVER=s3 requires ${missing.join(', ')}`)
  return {
    bucket: env.S3_BUCKET!,
    region: env.S3_REGION || 'auto',
    endpoint: env.S3_ENDPOINT || undefined,
    forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
    accessKeyId: env.S3_ACCESS_KEY_ID || undefined,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY || undefined,
    publicUrl: env.S3_PUBLIC_URL!,
  }
}

const isNotFound = (error: unknown) =>
  error instanceof S3ServiceException
    ? error.name === 'NoSuchKey' ||
      error.name === 'NotFound' ||
      error.$metadata?.httpStatusCode === 404
    : (error as { name?: string })?.name === 'NoSuchKey'

export function createS3Driver(options: S3DriverOptions): StorageDriver {
  const { bucket, publicUrl } = options
  const base = publicUrl.replace(/\/+$/, '')
  const client =
    options.client ??
    new S3Client({
      region: options.region,
      endpoint: options.endpoint,
      forcePathStyle: options.forcePathStyle,
      credentials:
        options.accessKeyId && options.secretAccessKey
          ? { accessKeyId: options.accessKeyId, secretAccessKey: options.secretAccessKey }
          : undefined, // default provider chain (instance role, env, …)
    })

  return {
    name: 's3',
    async put(key, body, contentType) {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: assertValidKey(key),
          Body: body,
          ContentType: contentType,
          ContentLength: body.length,
          // Keys are content-unique (random id per upload), so objects never change.
          CacheControl: options.cacheControl ?? 'public, max-age=31536000, immutable',
        }),
      )
    },
    async get(key) {
      try {
        const res = await client.send(
          new GetObjectCommand({ Bucket: bucket, Key: assertValidKey(key) }),
        )
        if (!res.Body) return null
        const bytes = await res.Body.transformToByteArray()
        return {
          body: Buffer.from(bytes),
          contentType: res.ContentType,
          size: res.ContentLength ?? bytes.length,
        }
      } catch (error) {
        if (isNotFound(error)) return null
        throw error
      }
    },
    async delete(key) {
      // S3 DeleteObject is idempotent (204 for missing keys).
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: assertValidKey(key) }))
    },
    publicUrl(key) {
      return `${base}/${assertValidKey(key)}`
    },
  }
}
