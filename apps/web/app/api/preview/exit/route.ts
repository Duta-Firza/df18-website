import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { safeRedirectPath } from '@/lib/preview'

/** Leave draft mode and return to `?path` (same-site path only) or the home page. */
export async function GET(request: Request) {
  ;(await draftMode()).disable()
  redirect(safeRedirectPath(new URL(request.url).searchParams.get('path')) ?? '/')
}
