import path from 'node:path'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { staticSecurityHeaders } from './lib/security-headers'

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

const nextConfig: NextConfig = {
  // Cache Components stays off: the strict nonce CSP requires every page to render per request
  // (no static shells), and full dynamic rendering keeps real HTTP status codes for notFound().
  // Data is cached below the rendering layer instead.
  output: 'standalone',
  outputFileTracingRoot: path.join(import.meta.dirname, '../../'),
  transpilePackages: ['@df18/ui', '@df18/content'],
  poweredByHeader: false,
  // Legacy WordPress URLs end with "/"; the proxy normalizes them in a single redirect hop.
  skipTrailingSlashRedirect: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [{ source: '/:path*', headers: staticSecurityHeaders() }]
  },
}

export default withNextIntl(nextConfig)
