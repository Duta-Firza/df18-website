import { NextRequest } from 'next/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'

const WEB = 'https://df18.co.id'
const CSIRT = 'https://csirt.df18.co.id'
const ADMIN = 'https://admin.df18.co.id'

let proxy: (req: NextRequest) => Response

beforeAll(async () => {
  vi.stubEnv('WEB_URL', WEB)
  vi.stubEnv('CSIRT_URL', CSIRT)
  vi.stubEnv('ADMIN_URL', ADMIN)
  ;({ proxy } = (await import('@/proxy')) as unknown as { proxy: typeof proxy })
})

function request(url: string) {
  const u = new URL(url)
  return new NextRequest(url, { headers: { host: u.host } })
}

/** Follow at most one redirect and assert the target is final (single hop). */
function expectSingleRedirect(from: string, to: string) {
  const res = proxy(request(from))
  expect(res.status, from).toBe(301)
  const location = res.headers.get('location')!
  expect(location, from).toBe(to)
  const next = proxy(request(location))
  expect(
    [200, 301].includes(next.status) && next.status !== 301,
    `${location} must not redirect again`,
  ).toBe(true)
}

describe('legacy redirects (single 301 hop)', () => {
  const corporate: [string, string][] = [
    ['/about-us/', `${WEB}/about`],
    ['/cyber-news-room/', `${WEB}/threat-intel`],
    [
      '/managed-detection-and-response-mdr/',
      `${WEB}/solutions/cyber-security/managed-detection-response`,
    ],
    [
      '/security-operations-center-soc/',
      `${WEB}/solutions/cyber-security/security-operations-center`,
    ],
    ['/vulnerability-assessment/', `${WEB}/solutions/cyber-security/vulnerability-assessment`],
    ['/penetration-testing/', `${WEB}/solutions/cyber-security/penetration-testing`],
    ['/tims', `${WEB}/support`],
    ['/tims/', `${WEB}/support`],
    ['/tims/index.php?a=add', `${WEB}/support`],
    ['/tims/ticket.php?track=ABC', `${WEB}/support`],
    ['/tims/admin/', `${ADMIN}/`],
    ['/privacy-policy/', `${WEB}/privacy-policy`],
    ['/id/about', `${WEB}/about`],
    ['/csirt/rfc2350', `${CSIRT}/rfc2350`],
    ['/en/csirt', `${CSIRT}/en`],
    ['/blog/2023/10/09/mid-year-state-of-cyber-security-apac', `${WEB}/newsroom`],
    ['/blog/', `${WEB}/newsroom`],
    ['/en/blog/2024/01/15/some-post/', `${WEB}/en/newsroom`],
    ['/en/pgp-key.asc', `${WEB}/pgp-key.asc`],
  ]
  for (const [from, to] of corporate)
    it(`df18.co.id${from}`, () => expectSingleRedirect(`${WEB}${from}`, to))

  const csirt: [string, string][] = [
    ['/rfc_2350/', `${CSIRT}/rfc2350`],
    ['/rfc-2350', `${CSIRT}/rfc2350`],
    ['/incident-disturbance-reporting/', `${CSIRT}/report-incident`],
    ['/cyber-news/', `${CSIRT}/threat-feed`],
    ['/privacy-policy/', `${WEB}/en/privacy-policy`],
    ['/support', `${WEB}/support`],
    ['/en/support', `${WEB}/en/support`],
    ['/support/track/', `${WEB}/support/track`],
    ['/tims/index.php', `${WEB}/support`],
    ['/en/pgp-key.asc', `${CSIRT}/pgp-key.asc`],
  ]
  for (const [from, to] of csirt) {
    it(`csirt.df18.co.id${from}`, () => {
      const res = proxy(request(`${CSIRT}${from}`))
      expect(res.status).toBe(301)
      expect(res.headers.get('location')).toBe(to)
    })
  }

  it('returns 410 for WordPress endpoints', () => {
    for (const path of [
      '/wp-login.php',
      '/xmlrpc.php',
      '/wp-admin/',
      '/wp-json/wp/v2/users',
      '/wp-cron.php',
      '/wp-content/uploads/2025/06/opswat-1024x465.jpg',
    ]) {
      expect(proxy(request(`${WEB}${path}`)).status, path).toBe(410)
    }
  })

  it('redirects www to the apex', () => {
    const res = proxy(request('https://www.df18.co.id/about'))
    expect(res.status).toBe(301)
    expect(res.headers.get('location')).toBe('https://df18.co.id/about')
  })
})

describe('routing', () => {
  it('rewrites the main host to the Indonesian route with a CSP nonce', () => {
    const res = proxy(request(`${WEB}/about`))
    expect(res.headers.get('x-middleware-rewrite')).toBe(`${WEB}/id/about`)
    expect(res.headers.get('content-security-policy')).toMatch(
      /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/,
    )
  })
  it('rewrites the CSIRT host into the /csirt section', () => {
    expect(proxy(request(`${CSIRT}/rfc2350`)).headers.get('x-middleware-rewrite')).toBe(
      `${CSIRT}/id/csirt/rfc2350`,
    )
    expect(proxy(request(`${CSIRT}/en`)).headers.get('x-middleware-rewrite')).toBe(
      `${CSIRT}/en/csirt`,
    )
  })
})
