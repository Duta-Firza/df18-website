const isDev = process.env.NODE_ENV === 'development'

/**
 * Strict CSP. Scripts and <style> elements need the per-request nonce; style attributes are allowed.
 * In development the dev server injects un-nonced <style> tags for HMR, so styles are relaxed there only.
 * `extra` adds origins per directive (e.g. an S3 media host for img-src).
 */
export function contentSecurityPolicy(nonce: string, extra: { img?: string[]; connect?: string[] } = {}) {
  const styleElem = isDev ? `'self' 'unsafe-inline'` : `'self' 'nonce-${nonce}'`
  const img = ["'self'", 'data:', 'blob:', ...(extra.img ?? [])].join(' ')
  const connect = ["'self'", ...(extra.connect ?? []), ...(isDev ? ['ws:', 'wss:'] : [])].join(' ')
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? ` 'unsafe-eval'` : ''}`,
    `style-src ${styleElem}`,
    `style-src-elem ${styleElem}`,
    `style-src-attr 'unsafe-inline'`,
    `img-src ${img}`,
    `font-src 'self'`,
    `connect-src ${connect}`,
    `worker-src 'self' blob:`,
    `frame-src 'none'`,
    `object-src 'none'`,
    `base-uri 'none'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    ...(isDev ? [] : ['upgrade-insecure-requests']),
  ].join('; ')
}

/** Headers that don't depend on the request. */
export function staticSecurityHeaders() {
  return [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value:
        'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), interest-cohort=()',
    },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
    // No includeSubDomains/preload: other df18.co.id subdomains (cPanel webmail, tms, acms, ...) live on
    // other hosts, some without valid HTTPS, and HSTS on the apex would lock visitors out of them.
    ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=63072000' }]),
  ]
}
