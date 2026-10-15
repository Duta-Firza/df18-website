import { expect, test } from '@playwright/test'

const WEB = process.env.WEB_URL ?? 'http://df18.localhost:3000'
const CSIRT = process.env.CSIRT_URL ?? 'http://csirt.df18.localhost:3000'

const pages = [
  `${WEB}/`,
  `${WEB}/en`,
  `${WEB}/about`,
  `${WEB}/solutions`,
  `${WEB}/solutions/cyber-security`,
  `${WEB}/solutions/digital-power/solar-pv`,
  `${WEB}/en/solutions/core-banking/banking-security-compliance`,
  `${WEB}/newsroom`,
  `${WEB}/threat-intel`,
  `${WEB}/trust`,
  `${WEB}/contact`,
  `${WEB}/privacy-policy`,
  `${WEB}/en/terms`,
  `${CSIRT}/`,
  `${CSIRT}/en`,
  `${CSIRT}/rfc2350`,
  `${CSIRT}/en/rfc2350`,
  `${CSIRT}/report-incident`,
  `${CSIRT}/threat-feed`,
]

test.describe('pages', () => {
  for (const url of pages) {
    test(`200 + no CSP violations: ${url}`, async ({ page }) => {
      const violations: string[] = []
      page.on(
        'console',
        (m) =>
          m.type() === 'error' &&
          /Content Security Policy/i.test(m.text()) &&
          violations.push(m.text()),
      )
      const res = await page.goto(url, { waitUntil: 'networkidle' })
      expect(res?.status()).toBe(200)
      await expect(page.locator('h1').first()).toBeVisible()
      expect(violations).toEqual([])
    })
  }

  test('unknown pages return a real 404', async ({ request }) => {
    expect((await request.get(`${WEB}/does-not-exist`)).status()).toBe(404)
    expect((await request.get(`${CSIRT}/does-not-exist`)).status()).toBe(404)
  })
})

test.describe('legacy URLs', () => {
  const redirects: [string, string][] = [
    [`${WEB}/about-us/`, `${WEB}/about`],
    [
      `${WEB}/managed-detection-and-response-mdr/`,
      `${WEB}/solutions/cyber-security/managed-detection-response`,
    ],
    [`${WEB}/cyber-news-room/`, `${WEB}/threat-intel`],
    [`${WEB}/tims/index.php?a=add`, `${WEB}/support`],
    [`${CSIRT}/rfc_2350/`, `${CSIRT}/rfc2350`],
    [`${CSIRT}/incident-disturbance-reporting/`, `${CSIRT}/report-incident`],
  ]
  for (const [from, to] of redirects) {
    test(`${from} → ${to} in one hop`, async ({ request }) => {
      const first = await request.get(from, { maxRedirects: 0 })
      expect(first.status()).toBe(301)
      expect(first.headers().location).toBe(to)
      expect((await request.get(to, { maxRedirects: 0 })).status()).toBe(200)
    })
  }
})

test.describe('machine-readable files', () => {
  test('security.txt, PGP key, sitemap', async ({ request }) => {
    const sec = await request.get(`${CSIRT}/.well-known/security.txt`)
    expect(await sec.text()).toMatch(/^Contact: mailto:sirt@csirt\.df18\.co\.id/m)
    expect(await (await request.get(`${CSIRT}/pgp-key.asc`)).text()).toContain(
      '-----BEGIN PGP PUBLIC KEY BLOCK-----',
    )
    expect(await (await request.get(`${WEB}/sitemap.xml`)).text()).toContain('hreflang="en"')
  })
})

test('switching language keeps the page at the top', async ({ page }) => {
  await page.goto(`${WEB}/`, { waitUntil: 'networkidle' })
  await page.locator('a[hreflang="en"]').first().click()
  await page.waitForURL('**/en')
  await page.waitForTimeout(500)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})
