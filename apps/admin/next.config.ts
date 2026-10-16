import path from 'node:path'
import { staticSecurityHeaders } from '@df18/security/csp'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.join(import.meta.dirname, '../../'),
  transpilePackages: ['@df18/ui', '@df18/content', '@df18/db', '@df18/security', '@df18/email', '@df18/auth', '@df18/jobs', '@df18/storage'],
  poweredByHeader: false,
  // Media uploads are up to 10 MB; the proxy buffers request bodies and would truncate at its 10 MB default.
  experimental: { proxyClientMaxBodySize: '11mb' },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [...staticSecurityHeaders(), { key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      // Uploaded media (/media/<key>) is public and immutable; it sets its own Cache-Control.
      { source: '/((?!media/).*)', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ]
  },
}

export default nextConfig
