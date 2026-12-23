import path from 'node:path'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { staticSecurityHeaders } from './lib/security-headers'

// The monorepo root .env is loaded by the package scripts (scripts/with-env.ts), so every
// Next process (proxy, render workers) inherits the same environment. In Docker, env comes from the container.
const root = path.join(import.meta.dirname, '../../')

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

const s3PublicUrl = process.env.S3_PUBLIC_URL?.replace(/\/+$/, '')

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
    '@df18/storage',
    '@df18/auth',
    '@df18/ticketing',
    '@df18/analytics',
  ],
  poweredByHeader: false,
  experimental: {
    // Ticket forms post up to 5 attachments (25 MB in total) through server actions; the proxy
    // buffers request bodies, so it needs the same headroom.
    serverActions: { bodySizeLimit: '26mb' },
    proxyClientMaxBodySize: '26mb',
  },
  // Legacy WordPress URLs end with "/"; the proxy normalizes them in a single redirect hop.
  skipTrailingSlashRedirect: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Only these local paths may go through the optimizer (uploads, migrated assets, brand files).
    localPatterns: [
      { pathname: '/media/**', search: '' },
      { pathname: '/legacy/**', search: '' },
      { pathname: '/brand/**', search: '' },
    ],
    // Media stored on S3/R2 (STORAGE_DRIVER=s3) is served from S3_PUBLIC_URL.
    remotePatterns: s3PublicUrl ? [new URL(`${s3PublicUrl}/**`)] : [],
  },
  async headers() {
    return [{ source: '/:path*', headers: staticSecurityHeaders() }]
  },
}

export default withNextIntl(nextConfig)
