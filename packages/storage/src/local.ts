import { createReadStream, existsSync } from 'node:fs'
import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import type { StorageDriver } from './driver'
import { assertValidKey } from './keys'
import { contentTypeForKey } from './mime'

/** Nearest directory (from cwd upwards) containing pnpm-workspace.yaml; cwd when there is none (containers). */
export function repoRoot(from = process.cwd()): string {
  let dir = path.resolve(/*turbopackIgnore: true*/ from)
  for (;;) {
    if (existsSync(path.join(dir, 'pnpm-workspace.yaml'))) return dir
    const parent = path.dirname(dir)
    if (parent === dir) return path.resolve(/*turbopackIgnore: true*/ from)
    dir = parent
  }
}

/** MEDIA_DIR (relative paths resolve from the repo root, so both apps share it) or `<repo>/storage/media`. */
export function defaultMediaDir(): string {
  const root = repoRoot()
  return path.resolve(root, process.env.MEDIA_DIR || 'storage/media')
}

export function createLocalDriver({
  dir = defaultMediaDir(),
}: { dir?: string } = {}): StorageDriver {
  // Runtime paths: the turbopackIgnore hints keep Next.js from tracing the whole repo into the build.
  const root = path.resolve(/*turbopackIgnore: true*/ dir)

  /** Validated key → absolute path that is guaranteed to stay inside `root`. */
  const resolve = (key: string) => {
    const file = path.resolve(root, assertValidKey(key))
    if (!file.startsWith(root + path.sep))
      throw new Error('Storage key escapes the media directory')
    return file
  }

  return {
    name: 'local',
    async put(key, body) {
      const file = resolve(key)
      await mkdir(path.dirname(file), { recursive: true })
      // Write then rename so readers never see a partially written file.
      const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
      await writeFile(tmp, body, { mode: 0o644 })
      await rename(tmp, file)
    },
    async get(key) {
      const file = resolve(key)
      const info = await stat(/*turbopackIgnore: true*/ file).catch(() => null)
      if (!info?.isFile()) return null
      return {
        body: Readable.toWeb(createReadStream(/*turbopackIgnore: true*/ file)) as ReadableStream<Uint8Array>,
        contentType: contentTypeForKey(key) ?? undefined,
        size: info.size,
      }
    },
    async delete(key) {
      await rm(resolve(key), { force: true })
    },
    publicUrl(key) {
      return `/media/${assertValidKey(key)}`
    },
  }
}
