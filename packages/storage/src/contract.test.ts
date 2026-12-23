import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import {
  DeleteObjectCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
  type GetObjectCommandOutput,
} from '@aws-sdk/client-s3'
import { mockClient } from 'aws-sdk-client-mock'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StorageDriver } from './driver'
import { buildKey, isValidKey, sanitizeFilename } from './keys'
import { createLocalDriver } from './local'
import { contentTypeForKey } from './mime'
import { createS3Driver, s3ClientConfig, s3OptionsFromEnv } from './s3'

type Harness = {
  driver: StorageDriver
  urlFor: (key: string) => string
  cleanup: () => Promise<void>
}

async function localHarness(): Promise<Harness> {
  const dir = await mkdtemp(path.join(tmpdir(), 'df18-storage-'))
  return {
    driver: createLocalDriver({ dir }),
    urlFor: (key) => `/media/${key}`,
    cleanup: () => rm(dir, { recursive: true, force: true }),
  }
}

/** S3 client mock backed by an in-memory bucket, so the contract exercises real round trips. */
async function s3Harness(): Promise<Harness> {
  const objects = new Map<string, { body: Buffer; contentType?: string }>()
  const mock = mockClient(S3Client)
  mock.on(PutObjectCommand).callsFake((input: PutObjectCommand['input']) => {
    expect(input.Bucket).toBe('df18-media')
    objects.set(input.Key!, {
      body: Buffer.from(input.Body as Buffer),
      contentType: input.ContentType,
    })
    return {}
  })
  mock.on(GetObjectCommand).callsFake((input: GetObjectCommand['input']) => {
    const obj = objects.get(input.Key!)
    if (!obj)
      throw new NoSuchKey({
        message: 'The specified key does not exist.',
        $metadata: { httpStatusCode: 404 },
      })
    const body = { transformToByteArray: async () => new Uint8Array(obj.body) }
    return {
      Body: body as unknown as GetObjectCommandOutput['Body'],
      ContentType: obj.contentType,
      ContentLength: obj.body.length,
    }
  })
  mock.on(DeleteObjectCommand).callsFake((input: DeleteObjectCommand['input']) => {
    objects.delete(input.Key!)
    return {}
  })
  const driver = createS3Driver({
    bucket: 'df18-media',
    region: 'auto',
    endpoint: 'https://example.r2.cloudflarestorage.com',
    accessKeyId: 'test',
    secretAccessKey: 'test',
    publicUrl: 'https://media.df18.test/',
    client: new S3Client({ region: 'auto' }),
  })
  return {
    driver,
    urlFor: (key) => `https://media.df18.test/${key}`,
    cleanup: async () => {
      mock.restore()
    },
  }
}

async function readBody(body: ReadableStream<Uint8Array> | Buffer): Promise<Buffer> {
  if (Buffer.isBuffer(body)) return body
  const chunks: Uint8Array[] = []
  for await (const chunk of body as unknown as AsyncIterable<Uint8Array>) chunks.push(chunk)
  return Buffer.concat(chunks)
}

const traversal = [
  '../secret.png',
  '2026/../../etc/passwd',
  '/etc/passwd',
  '2026\\10\\x.png',
  '2026/10/..',
  '2026//x.png',
  '.env',
  '2026/10/.hidden.png',
  '2026/10/%2e%2e/x.png',
  '2026/10/x y.png',
  '',
]

describe.each([
  ['local', localHarness],
  ['s3', s3Harness],
] as const)('storage contract: %s driver', (_name, setup) => {
  let h: Harness
  beforeEach(async () => {
    h = await setup()
  })
  afterEach(async () => {
    await h.cleanup()
  })

  it('round-trips put → get → delete', async () => {
    const key = '2026/10/abc123-logo.png'
    const bytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])
    await h.driver.put(key, bytes, 'image/png')

    const got = await h.driver.get(key)
    expect(got).not.toBeNull()
    expect(await readBody(got!.body)).toEqual(bytes)
    expect(got!.contentType).toBe('image/png')
    expect(got!.size).toBe(bytes.length)

    await h.driver.delete(key)
    expect(await h.driver.get(key)).toBeNull()
  })

  it('returns null for missing keys and deletes idempotently', async () => {
    expect(await h.driver.get('2026/10/missing.pdf')).toBeNull()
    await expect(h.driver.delete('2026/10/missing.pdf')).resolves.toBeUndefined()
  })

  it('overwrites an existing key', async () => {
    const key = '2026/10/x-doc.pdf'
    await h.driver.put(key, Buffer.from('one'), 'application/pdf')
    await h.driver.put(key, Buffer.from('two'), 'application/pdf')
    expect((await readBody((await h.driver.get(key))!.body)).toString()).toBe('two')
  })

  it('builds public URLs', () => {
    expect(h.driver.publicUrl('2026/10/abc123-logo.png')).toBe(h.urlFor('2026/10/abc123-logo.png'))
  })

  it.each(traversal)('rejects unsafe key %j', async (key) => {
    await expect(h.driver.put(key, Buffer.from('x'), 'image/png')).rejects.toThrow(
      /Invalid storage key/,
    )
    await expect(h.driver.get(key)).rejects.toThrow(/Invalid storage key/)
    await expect(h.driver.delete(key)).rejects.toThrow(/Invalid storage key/)
    expect(() => h.driver.publicUrl(key)).toThrow(/Invalid storage key/)
  })
})

describe('local driver filesystem', () => {
  it('writes inside the media directory only (no temp files left behind)', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'df18-storage-'))
    try {
      const driver = createLocalDriver({ dir })
      await driver.put('2026/10/a-b.webp', Buffer.from('x'), 'image/webp')
      expect(await readdir(path.join(dir, '2026/10'))).toEqual(['a-b.webp'])
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})

describe('s3 driver on S3-compatible stores', () => {
  it('treats 404 NoSuchKey on delete as already deleted (GCS)', async () => {
    const mock = mockClient(S3Client)
    try {
      mock
        .on(DeleteObjectCommand)
        .rejects(new NoSuchKey({ message: 'No such object', $metadata: { httpStatusCode: 404 } }))
      const driver = createS3Driver({
        bucket: 'df18-media',
        region: 'auto',
        endpoint: 'https://storage.googleapis.com',
        publicUrl: 'https://storage.googleapis.com/df18-media',
        client: new S3Client({ region: 'auto' }),
      })
      await expect(driver.delete('2026/10/gone.png')).resolves.toBeUndefined()
      mock.on(DeleteObjectCommand).rejects(new Error('AccessDenied'))
      await expect(driver.delete('2026/10/gone.png')).rejects.toThrow('AccessDenied')
    } finally {
      mock.restore()
    }
  })
})

describe('s3 client config', () => {
  const gcs = s3OptionsFromEnv({
    S3_BUCKET: 'df18-media',
    S3_ENDPOINT: 'https://storage.googleapis.com',
    S3_FORCE_PATH_STYLE: 'true',
    S3_PUBLIC_URL: 'https://storage.googleapis.com/df18-media',
  })

  it('sends only required checksums to S3-compatible endpoints (GCS, R2, MinIO)', () => {
    expect(gcs.region).toBe('auto')
    expect(s3ClientConfig(gcs)).toMatchObject({
      endpoint: 'https://storage.googleapis.com',
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })
  })

  it('keeps the SDK checksum defaults on AWS S3', () => {
    const config = s3ClientConfig({ ...gcs, endpoint: undefined, region: 'ap-southeast-3' })
    expect(config).not.toHaveProperty('requestChecksumCalculation')
    expect(config).not.toHaveProperty('responseChecksumValidation')
  })
})

describe('keys', () => {
  it('accepts generated keys', () => {
    expect(isValidKey('2026/10/V1StGXR8_Z-logo.png')).toBe(true)
    expect(isValidKey('2026/10/-abc_def-x.pdf')).toBe(true)
  })

  it('sanitizes filenames', () => {
    expect(sanitizeFilename('Logo Partner (Final) ÄÖ.PNG')).toBe('logo-partner-final-ao.png')
    expect(sanitizeFilename('../../etc/passwd')).toBe('passwd')
    expect(sanitizeFilename('C:\\Users\\me\\laporan tahunan.pdf')).toBe('laporan-tahunan.pdf')
    expect(sanitizeFilename('.htaccess')).toBe('htaccess')
    expect(sanitizeFilename('文件.png')).toBe('file.png')
    expect(sanitizeFilename('foto.html', 'jpg')).toBe('foto.jpg')
    expect(sanitizeFilename('a'.repeat(300) + '.png')).toHaveLength(84)
  })

  it('builds dated keys', () => {
    expect(buildKey('logo.png', 'abc123', new Date('2026-10-15T12:00:00Z'))).toBe(
      '2026/10/abc123-logo.png',
    )
  })

  it('maps whitelisted extensions to content types', () => {
    expect(contentTypeForKey('2026/10/a.JPG')).toBe('image/jpeg')
    expect(contentTypeForKey('2026/10/a.svg')).toBe('image/svg+xml')
    expect(contentTypeForKey('2026/10/a.pdf')).toBe('application/pdf')
    expect(contentTypeForKey('2026/10/a.html')).toBeNull()
    expect(contentTypeForKey('2026/10/constructor')).toBeNull()
    expect(contentTypeForKey('2026/10/a.toString')).toBeNull()
  })
})
