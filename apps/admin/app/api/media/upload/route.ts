import { createHash } from 'node:crypto'
import { can, type StaffRole } from '@df18/auth/permissions'
import { createMedia, findMediaBySha256, mediaFolderSchema, recordAudit } from '@df18/db/admin'
import { buildKey, getStorage, sanitizeFilename } from '@df18/storage'
import { nanoid } from 'nanoid'
import type { NextRequest } from 'next/server'
import { MAX_UPLOAD_BYTES } from '@/components/media/types'
import { actorFor, getSession } from '@/lib/auth'
import { ADMIN_URL } from '@/lib/env'
import { inspectUpload, toMediaItem } from '@/lib/media'

const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

/** Same-origin requests only (the session cookie is shared with sibling subdomains' requests). */
function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    const { host } = new URL(origin)
    return host === new URL(ADMIN_URL).host || host === request.headers.get('host')
  } catch {
    return false
  }
}

/**
 * POST multipart/form-data `file` (+ optional `folder`). Stores the file, records it in `media`
 * and returns `{ media, duplicate }`. Identical bytes (sha256) return the existing record.
 */
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail(403, 'Permintaan ditolak (asal tidak valid).')

  const session = await getSession()
  if (!session) return fail(401, 'Sesi Anda berakhir. Silakan masuk kembali.')
  const user = session.user as typeof session.user & {
    role?: string
    banned?: boolean
    twoFactorEnabled?: boolean
  }
  if (user.banned) return fail(403, 'Akun Anda dinonaktifkan.')
  if (!user.twoFactorEnabled)
    return fail(403, 'Aktifkan autentikasi dua faktor sebelum mengunggah media.')
  if (!can(user.role, { media: ['write'] }))
    return fail(403, 'Anda tidak memiliki izin mengunggah media.')

  const length = Number(request.headers.get('content-length') ?? 0)
  if (length > MAX_UPLOAD_BYTES + 512 * 1024) return fail(413, 'Ukuran file melebihi batas 10 MB.')

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'Data unggahan tidak valid.')
  }
  const file = form.get('file')
  if (!(file instanceof File)) return fail(400, 'Pilih file yang akan diunggah.')
  if (file.size === 0) return fail(400, 'File kosong.')
  if (file.size > MAX_UPLOAD_BYTES) return fail(413, 'Ukuran file melebihi batas 10 MB.')
  const folder = mediaFolderSchema.safeParse(form.get('folder') || 'general')
  if (!folder.success) return fail(400, folder.error.issues[0]?.message ?? 'Folder tidak valid.')

  const buf = Buffer.from(await file.arrayBuffer())
  const filename =
    file.name
      .normalize('NFC')
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .trim()
      .slice(0, 200) || 'file'
  const inspected = await inspectUpload(buf, filename, file.type)
  if (!inspected.ok) return fail(415, inspected.error)

  const sha256 = createHash('sha256').update(buf).digest('hex')
  const existing = await findMediaBySha256(sha256)
  if (existing)
    return Response.json(
      { media: toMediaItem(existing), duplicate: true },
      { headers: { 'Cache-Control': 'no-store' } },
    )

  const staff = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: (user.role ?? 'editor') as StaffRole,
    twoFactorEnabled: true,
  }
  const actor = await actorFor(staff)
  const storage = getStorage()
  const key = buildKey(sanitizeFilename(filename, inspected.ext), nanoid(10))
  const body = inspected.body ?? buf
  await storage.put(key, body, inspected.mime)
  let record
  try {
    record = await createMedia({
      key,
      driver: storage.name,
      filename,
      mime: inspected.mime,
      size: body.length,
      width: inspected.width,
      height: inspected.height,
      blurDataURL: inspected.blurDataURL,
      sha256,
      folder: folder.data,
      uploadedBy: { id: actor.id, email: actor.email },
    })
  } catch (error) {
    await storage.delete(key).catch(() => undefined)
    // Same file uploaded twice at the same moment: the unique sha256 index keeps one record.
    if ((error as { code?: number }).code === 11000) {
      const winner = await findMediaBySha256(sha256)
      if (winner) return Response.json({ media: toMediaItem(winner), duplicate: true }, { headers: { 'Cache-Control': 'no-store' } })
    }
    throw error
  }
  await recordAudit(
    actor,
    'media.upload',
    { type: 'media', id: record.id, label: filename },
    { key, mime: inspected.mime, size: body.length },
  )
  return Response.json(
    { media: toMediaItem(record), duplicate: false },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  )
}
