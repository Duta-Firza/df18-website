import { getSettings } from '@/lib/data'

/** DF18-CSIRT public key (also referenced by security.txt and RFC 2350 §2.7). */
export async function GET() {
  const { csirt } = await getSettings()
  return new Response(csirt.pgpPublicKey, {
    headers: {
      'content-type': 'application/pgp-keys; charset=utf-8',
      'content-disposition': 'inline; filename="df18-csirt.asc"',
    },
  })
}
