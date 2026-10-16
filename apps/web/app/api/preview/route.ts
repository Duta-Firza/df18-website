import { verifyPreview } from '@df18/security/revalidate'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { safeRedirectPath } from '@/lib/preview'

/**
 * Entry point for admin previews: `/api/preview?path=/about&exp=<unix>&sig=<hmac>` (signed by the admin
 * with REVALIDATE_SECRET, short-lived). Turns on draft mode for this browser and opens `path`, which then
 * renders the unpublished draft.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const path = safeRedirectPath(params.get('path'))
  const exp = Number(params.get('exp'))
  const sig = params.get('sig') ?? ''
  if (!path || !verifyPreview(process.env.REVALIDATE_SECRET, path, exp, sig)) {
    return new Response(
      'Tautan pratinjau tidak valid atau sudah kedaluwarsa. Buka pratinjau lagi dari admin.',
      {
        status: 401,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
      },
    )
  }
  ;(await draftMode()).enable()
  redirect(path)
}
