import path from 'node:path'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { staticSecurityHeaders } from './lib/security-headers'

// The monorepo root .env is loaded by the package scripts (scripts/with-env.ts), so every
// Next process (proxy, render workers) inherits the same environment. In Docker, env comes from the container.
const root = path.join(import.meta.dirname, '../../')

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

const nextConfig: NextConfig = {
  // Cache Components stays off: the strict nonce CSP requires every page to render per request
  // (no static shells), and full dynamic rendering keeps real HTTP status codes for notFound().
  // Data is cached below the rendering layer instead (lib/data.ts).
  output: 'standalone',
  outputFileTracingRoot: root,
  transpilePackages: [
    '@df18/ui',
    '@df18/content',
    '@df18/db',
    '@df18/security',
    '@df18/email',
    '@df18/jobs',
  ],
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
