import path from 'node:path'
import { staticSecurityHeaders } from '@df18/security/csp'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(import.meta.dirname, '../../'),
  transpilePackages: ['@df18/ui', '@df18/content', '@df18/db', '@df18/security', '@df18/email', '@df18/auth', '@df18/jobs', '@df18/storage', '@df18/ticketing', '@df18/analytics'],
  poweredByHeader: false,
  // Media uploads are up to 10 MB and ticket replies carry up to 25 MB of attachments; the proxy
  // buffers request bodies and would truncate at its 10 MB default.
  experimental: { serverActions: { bodySizeLimit: '26mb' }, proxyClientMaxBodySize: '26mb' },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [...staticSecurityHeaders(), { key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      // Uploaded media (/media/<key>) is public and immutable, ticket attachments are `private, no-store`;
      // both set their own Cache-Control.
      { source: '/((?!media/|api/tickets/files/).*)', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ]
  },
}

export default nextConfig
