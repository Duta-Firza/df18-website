import {
  chromium,
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Page,
} from '@playwright/test'
import { CSIRT, helper, linkFrom, solveAltcha, watch, WEB, type Mail } from './utils'

/**
 * First-party visitor analytics end to end, against the running site and its database: pageviews
 * (full, client-side, back), engaged time, outbound and CTA clicks, custom events, and the privacy
 * guarantees (no cookies or storage, no IP/user agent/query strings stored, ticket IDs masked, GPC,
 * previews, bots and foreign origins dropped), then rollups vs raw events.
 *
 * Real visitors' data lives in the same collections, so test traffic is identifiable: a per-run
 * user agent plus TEST-NET X-Real-IP addresses. Their events are found and deleted by the daily visitor
 * id the server computes from those (see analytics-helper.ts); everything else the run creates
 * (inquiry, ticket, incident report, customer account, emails, rate-limit counters) is deleted too.
 */

const stamp = Date.now().toString(36)
/** A regular desktop Chrome with a per-run marker; this string must never be stored. */
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) ' +
  `Chrome/141.0.0.0 Safari/537.36 df18-e2e/${stamp}`
const email = `e2e-analytics-${stamp}@df18.test`
const password = `Df18-e2e-${stamp}-Hx4#mRt8`
const secret = `secret-${stamp}`

type Visitor = { ip: string; ua: string }
type Event = {
  type: 'p' | 'e' | 'o' | 'v'
  path: string
  vid: string
  meta: { site: string; locale: string }
  ref?: string
  utm?: Record<string, string>
  dur?: number
  name?: string
  props?: Record<string, string>
}

const visitors: Visitor[] = []

/** A new test visitor (TEST-NET-2 address, unique within the run). */
function visitor(ua = UA): Visitor {
  const v = { ip: `198.51.100.${21 + visitors.length}`, ua }
  visitors.push(v)
  return v
}

const db = <T>(command: string, args: Record<string, unknown>) =>
  helper<T>(command, args, 'analytics-helper.ts')

/** Stored events of these visitors; with `wait`, once that many matching ones are in (≤ 8 s). */
function eventsOf(
  who: Visitor | Visitor[],
  wait?: { type?: Event['type']; name?: string; min: number },
): Event[] {
  return db<{ events: Event[] }>('events', { visitors: [who].flat(), wait }).events
}

const views = (events: Event[]) =>
  events.filter((e) => e.type === 'p').map((e) => `${e.meta.site} ${e.meta.locale} ${e.path}`)
const named = (events: Event[], type: Event['type'], name?: string) =>
  events.filter((e) => e.type === type && (name === undefined || e.name === name))

/** A browser context that plays a regular (non-automated) visitor. */
async function visit(
  browser: Browser,
  v: Visitor,
  { headers = {}, init }: { headers?: Record<string, string>; init?: () => void } = {},
) {
  const context = await browser.newContext({
    userAgent: v.ua,
    extraHTTPHeaders: { 'X-Real-IP': v.ip, ...headers },
    viewport: { width: 1360, height: 900 },
  })
  // m.js stays silent in automated browsers (navigator.webdriver).
  await context.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }),
  )
  if (init) await context.addInitScript(init)
  return { context, errors: watch(context), page: await context.newPage() }
}

/**
 * POST a beacon directly (as m.js would) and check the answer: 202 and no cookie set. (Next.js
 * itself clears an invalid draft-mode cookie it receives: deleting is the only change allowed.)
 */
async function beacon(
  request: APIRequestContext,
  v: Visitor,
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
) {
  const response = await request.post(`${WEB}/api/m`, {
    data: JSON.stringify({ g: 0, w: 1360, ...body }),
    headers: {
      'content-type': 'text/plain',
      'user-agent': v.ua,
      'x-real-ip': v.ip,
      origin: WEB,
      ...headers,
    },
  })
  expect(response.status()).toBe(202)
  const cookies = response.headersArray().filter((h) => h.name.toLowerCase() === 'set-cookie')
  for (const { value } of cookies) expect(value).toMatch(/^[^=;]+=;.*Expires=Thu, 01 Jan 1970/)
  if (!headers.cookie) expect(cookies).toEqual([])
}

/** Follow a link without leaving the page (the click itself still reaches m.js). */
async function clickWithoutLeaving(
  page: Page,
  selector: string,
  button: 'left' | 'middle' = 'left',
) {
  const link = page.locator(selector).first()
  await link.evaluate((a) =>
    ['click', 'auxclick'].forEach((type) => a.addEventListener(type, (e) => e.preventDefault())),
  )
  await link.click({ button })
}

/** The visible copy of a header element (the mobile drawer holds a hidden one). */
const inHeader = (page: Page, selector: string) =>
  page.locator(`header ${selector}`).filter({ visible: true }).first()

test.describe.configure({ mode: 'serial' })

test.beforeAll(() => {
  const settings = db<{ enabled: boolean; honorGpc: boolean; excludedIps: string[] }>(
    'settings',
    {},
  )
  expect(settings.enabled, 'analytics is switched off in the admin').toBe(true)
  expect(settings.honorGpc, 'the GPC test needs "honor GPC" on').toBe(true)
})

test.afterAll(() => {
  const analytics = db<Record<string, unknown>>('cleanup', { visitors, emails: [email] })
  console.info('analytics e2e cleanup:', JSON.stringify(analytics))
  const support = helper<Record<string, number>>('cleanup', { emails: [email] })
  console.info('analytics e2e cleanup (portal):', JSON.stringify(support))
})

test('anonymous visitors get no cookies and no web storage', async ({ browser }) => {
  const v = visitor()
  const { context, page, errors } = await visit(browser, v)
  const setCookie: string[] = []
  let beacons = 0
  context.on('response', async (response) => {
    if (response.url().endsWith('/api/m')) beacons++
    const value = await response.headerValue('set-cookie').catch(() => null)
    if (value) setCookie.push(`${response.url()}: ${value}`)
  })
  const storage = () =>
    page.evaluate(() => ({
      cookie: document.cookie,
      local: localStorage.length,
      session: sessionStorage.length,
    }))
  const empty = { cookie: '', local: 0, session: 0 }

  await page.goto(`${WEB}/`)
  await page.locator('main [data-analytics="cta_solutions"]').first().click()
  await page.waitForURL(`${WEB}/solutions`)
  await page.goBack()
  await page.waitForURL(`${WEB}/`)
  await page.goto(`${WEB}/en/about`)
  await inHeader(page, '[data-analytics="cta_contact"]').click()
  await page.waitForURL(`${WEB}/en/contact`)
  expect(await storage()).toEqual(empty)

  await page.goto(`${CSIRT}/`)
  await inHeader(page, 'a[href="/rfc2350"]').click()
  await page.waitForURL(`${CSIRT}/rfc2350`)
  await page.goto(`${CSIRT}/en/report-incident`)
  await clickWithoutLeaving(page, 'a[href="https://www.first.org/tlp/"]')
  await page.waitForTimeout(500)
  expect(await storage()).toEqual(empty)

  expect(await context.cookies()).toEqual([])
  expect(beacons).toBeGreaterThan(5)
  expect(setCookie).toEqual([])
  expect(errors).toEqual([])
  // The visit was recorded, so the checks above covered a counted visitor.
  expect(views(eventsOf(v, { type: 'p', min: 8 }))).toHaveLength(8)
  await context.close()
})

test('pageviews: full load, client-side navigation and back; engaged time', async ({ browser }) => {
  const v = visitor()
  const { context, page, errors } = await visit(browser, v)
  await page.goto(`${WEB}/about`)
  await page.evaluate(() => Object.assign(window, { e2eDocument: true }))
  await page.waitForTimeout(1200) // engaged time is only sent from 1 s on
  await inHeader(page, 'a[href="/trust"]').click()
  await page.waitForURL(`${WEB}/trust`)
  await page.waitForTimeout(1200)
  await page.goBack()
  await page.waitForURL(`${WEB}/about`)
  // Still the same document: both navigations were client-side.
  expect(await page.evaluate(() => 'e2eDocument' in window)).toBe(true)
  // Same-path URL changes (query, hash) are not pageviews.
  await page.evaluate(() => history.replaceState(history.state, '', '/about?tab=team'))
  await page.evaluate(() => history.pushState(history.state, '', '/about#team'))
  await page.waitForTimeout(1200)
  // Hiding the tab sends the engaged time of the current page.
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })

  const events = eventsOf(v, { type: 'e', min: 3 })
  expect(views(events)).toEqual([
    'corporate id /about',
    'corporate id /trust',
    'corporate id /about',
  ])
  const engaged = named(events, 'e')
  expect(engaged.map((e) => e.path)).toEqual(['/about', '/trust', '/about'])
  for (const e of engaged) expect(e.dur).toBeGreaterThanOrEqual(1000)
  expect(errors).toEqual([])
  await context.close()
})

test('engaged time is sent when the page is left', async () => {
  // Beacons sent while a page unloads bypass Playwright's per-context user agent and headers, so
  // this browser also gets the test user agent on its command line; without X-Real-IP the server
  // sees the IP as "unknown" (the visitor id still comes from the per-run user agent).
  const v = { ip: 'unknown', ua: `${UA} unload` }
  visitors.push(v)
  const own = await chromium.launch({ args: [`--user-agent=${v.ua}`] })
  try {
    const context = await own.newContext({ userAgent: v.ua })
    await context.addInitScript(() =>
      Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }),
    )
    const page = await context.newPage()
    await page.goto(`${WEB}/about`)
    await page.waitForTimeout(1500)
    await page.goto(`${CSIRT}/`) // full navigation (pagehide)
    await page.waitForTimeout(1500)
    await page.close({ runBeforeUnload: true }) // closing the tab
    await new Promise((r) => setTimeout(r, 1000)) // the browser still has to send that beacon
  } finally {
    await own.close()
  }
  const events = eventsOf(v, { type: 'e', min: 2 })
  expect(views(events)).toEqual(['corporate id /about', 'csirt id /'])
  const engaged = named(events, 'e')
  expect(engaged.map((e) => `${e.meta.site} ${e.path}`)).toEqual(['corporate /about', 'csirt /'])
  for (const e of engaged) expect(e.dur).toBeGreaterThanOrEqual(1000)
})

test('without navigator.sendBeacon the beacon falls back to fetch', async ({ browser }) => {
  const v = visitor()
  const { context, page, errors } = await visit(browser, v, {
    init: () => {
      delete (Navigator.prototype as { sendBeacon?: unknown }).sendBeacon
    },
  })
  await page.goto(`${WEB}/en`)
  expect(await page.evaluate(() => typeof navigator.sendBeacon)).toBe('undefined')
  await inHeader(page, 'a[href="/en/about"]').click()
  await page.waitForURL(`${WEB}/en/about`)
  expect(views(eventsOf(v, { type: 'p', min: 2 }))).toEqual([
    'corporate en /',
    'corporate en /about',
  ])
  expect(errors).toEqual([])
  await context.close()
})

test('query strings are dropped (UTM tags kept) and ticket IDs masked', async ({ browser }) => {
  const v = visitor()
  const { context, page } = await visit(browser, v)
  await page.goto(
    `${WEB}/about?utm_source=E2E&utm_medium=test&utm_campaign=analytics-${stamp}&token=${secret}`,
  )
  const ticket = await page.goto(`${WEB}/en/support/tickets/DF-QA00-0000?t=${secret}`)
  expect(ticket?.status()).toBe(404)

  const events = eventsOf(v, { type: 'p', min: 2 })
  expect(views(events)).toEqual(['corporate id /about', 'corporate en /support/tickets/:ticket'])
  expect(events[0]!.utm).toEqual({ s: 'e2e', m: 'test', c: `analytics-${stamp}` })
  const stored = JSON.stringify(events)
  for (const text of [secret, 'token', 'DF-QA00']) expect(stored).not.toContain(text)
  await context.close()
})

test('GPC, previews, bots and foreign origins are not counted', async ({ browser, request }) => {
  const [gpcSignal, gpcHeader, preview, foreign, control] = [
    visitor(),
    visitor(),
    visitor(),
    visitor(),
    visitor(),
  ]
  const bot = visitor(
    `Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html) df18-e2e/${stamp}`,
  )

  // navigator.globalPrivacyControl = true
  const a = await visit(browser, gpcSignal, {
    init: () =>
      Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }),
  })
  const sentA = a.page.waitForRequest((r) => r.url().endsWith('/api/m'))
  await a.page.goto(`${WEB}/about`)
  await sentA
  // The Sec-GPC: 1 request header (on the beacon too)
  const b = await visit(browser, gpcHeader, { headers: { 'Sec-GPC': '1' } })
  const sentB = b.page.waitForRequest((r) => r.url().endsWith('/api/m'))
  await b.page.goto(`${WEB}/trust`)
  expect((await (await sentB).allHeaders())['sec-gpc']).toBe('1')

  await beacon(request, preview, { t: 'p', p: '/about' }, { cookie: '__prerender_bypass=e2e' })
  await beacon(request, bot, { t: 'p', p: '/about' })
  await beacon(request, foreign, { t: 'p', p: '/about' }, { origin: 'https://evil.example' })
  // Control: the same beacon from a regular visitor counts, and is written after the others.
  await beacon(request, control, { t: 'p', p: '/about' })
  expect(views(eventsOf(control, { type: 'p', min: 1 }))).toEqual(['corporate id /about'])
  await new Promise((r) => setTimeout(r, 1500))
  expect(eventsOf([gpcSignal, gpcHeader, preview, foreign, bot])).toEqual([])
  await a.context.close()
  await b.context.close()
})

test('CTA clicks, PGP key downloads and outbound links are recorded', async ({ browser }) => {
  const v = visitor()
  const { context, page, errors } = await visit(browser, v)
  const sent: { t?: string; h?: string }[] = []
  await context.route('**/api/m', async (route) => {
    try {
      sent.push(JSON.parse(route.request().postDataBuffer()?.toString('utf8') ?? '{}'))
    } catch {
      // not JSON: not ours to check
    }
    await route.continue()
  })
  // In case a click does leave the page: keep it off the internet.
  await context.route('https://www.first.org/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>TLP</title>' }),
  )

  await page.goto(`${WEB}/`)
  await page.locator('main [data-analytics="cta_solutions"]').first().click()
  await page.waitForURL(`${WEB}/solutions`)
  await inHeader(page, '[data-analytics="cta_contact"]').click()
  await page.waitForURL(`${WEB}/contact`)

  await page.goto(`${CSIRT}/rfc2350`)
  const download = page.waitForEvent('download')
  await page.locator('a[download][data-analytics="pgp_key_download"]').first().click()
  expect((await download).suggestedFilename()).toMatch(/\.asc$/)

  await page.goto(`${CSIRT}/report-incident`)
  await clickWithoutLeaving(page, 'a[href="https://www.first.org/tlp/"]')
  await clickWithoutLeaving(page, 'a[href="https://www.first.org/tlp/"]', 'middle')
  // A link to the other DF18 host is not outbound.
  await clickWithoutLeaving(page, `footer a[href^="${WEB}/"]`)

  const events = eventsOf(v, { type: 'o', min: 2 })
  expect(named(events, 'v').map((e) => `${e.meta.site} ${e.path} ${e.name}`)).toEqual([
    'corporate / cta_solutions',
    'corporate /solutions cta_contact',
    'csirt /rfc2350 pgp_key_download',
  ])
  expect(named(events, 'o').map((e) => `${e.path} ${e.name}`)).toEqual([
    '/report-incident first.org/tlp',
    '/report-incident first.org/tlp',
  ])
  // Not even sent: links between df18.co.id and csirt.df18.co.id.
  const outbound = sent.filter((b) => b.t === 'o').map((b) => b.h)
  expect(outbound).toEqual(['https://www.first.org/tlp/', 'https://www.first.org/tlp/'])
  expect(errors).toEqual([])
  await context.close()
})

test('a sent contact form records contact_submitted with its topic', async ({ browser }) => {
  const v = visitor()
  const { context, page, errors } = await visit(browser, v)
  await page.goto(`${WEB}/contact`)
  const form = page.locator('form').filter({ has: page.locator('textarea[name=message]') })
  await form.locator('input[name=name]').fill('E2E Analytics')
  await form.locator('input[name=email]').fill(email)
  await form.locator('select[name=interest]').selectOption('cyber-security')
  await form.locator('textarea[name=message]').fill(`Pesan uji analitik otomatis (${stamp}).`)
  await form.locator('input[name=consent]').check()
  await solveAltcha(page)
  await form.getByRole('button', { name: 'Kirim pesan' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Terima kasih' })).toBeVisible({
    timeout: 30_000,
  })

  const events = eventsOf(v, { type: 'v', name: 'contact_submitted', min: 1 })
  const sent = named(events, 'v', 'contact_submitted')
  expect(sent).toHaveLength(1)
  expect(sent[0]).toMatchObject({ path: '/contact', props: { interest: 'cyber-security' } })
  expect(db<{ interest: string } | null>('inquiry', { email })).toEqual({
    interest: 'cyber-security',
  })
  const stored = JSON.stringify(events)
  for (const text of [email, 'E2E Analytics', stamp]) expect(stored).not.toContain(text)
  expect(errors).toEqual([])
  await context.close()
})

test.describe('portal confirmations', () => {
  const v = { ip: '198.51.100.20', ua: UA }
  let portal: { context: BrowserContext; page: Page; errors: string[] }
  let trackingId = ''

  test.beforeAll(async ({ browser }) => {
    visitors.push(v)
    portal = await visit(browser, v)
  })
  test.afterAll(async () => {
    await portal?.context.close()
  })

  test('a new ticket records ticket_submitted once', async () => {
    const { page, errors } = portal
    await page.goto(`${WEB}/support/new`)
    await page.locator('input[name=name]').fill('E2E Analytics')
    await page.locator('input[name=email]').fill(email)
    await page.locator('select[name=categoryId]').selectOption({ index: 1 })
    await page.locator('input[name=subject]').fill(`E2E analytics ${stamp}`)
    await page.locator('textarea[name=message]').fill(`Pesan uji analitik (${stamp}).`)
    await page.locator('input[name=consent]').check()
    await solveAltcha(page)
    await page.getByRole('button', { name: 'Kirim tiket' }).click()
    await page.waitForURL(/\/support\/tickets\/DF-[0-9A-Z]{4}-[0-9A-Z]{4}\?created=1$/, {
      timeout: 30_000,
    })
    trackingId = new URL(page.url()).pathname.split('/').pop()!
    eventsOf(v, { name: 'ticket_submitted', min: 1 })
    // Reloading the confirmation doesn't count the ticket again.
    await page.reload()
    await expect(page.getByRole('status').filter({ hasText: trackingId })).toBeVisible()
    await page.waitForTimeout(2000)

    const events = eventsOf(v)
    const sent = named(events, 'v', 'ticket_submitted')
    const { category } = helper<{ category: string }>('incident', { trackingId })
    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({
      path: '/support/tickets/:ticket',
      props: { category, signed_in: 'no' },
    })
    expect(JSON.stringify(events)).not.toContain(trackingId)
    expect(errors).toEqual([])
  })

  test('a rating records csat_submitted', async () => {
    const { page, errors } = portal
    helper('resolve', { trackingId })
    await page.goto(`${WEB}/support/tickets/${trackingId}#csat`)
    const csat = page.locator('section#csat')
    await csat.getByRole('radio', { name: /^5 dari 5/ }).check({ force: true })
    await csat.getByRole('button', { name: 'Kirim penilaian' }).click()
    await page.waitForURL(`${WEB}/support/tickets/${trackingId}?notice=rated#csat`)
    const sent = named(eventsOf(v, { name: 'csat_submitted', min: 1 }), 'v', 'csat_submitted')
    expect(sent).toHaveLength(1)
    expect(sent[0]!.props).toEqual({ rating: '5' })
    expect(errors).toEqual([])
  })

  test('the track form records ticket_track_requested', async () => {
    const { page, errors } = portal
    await page.goto(`${WEB}/support/track`)
    await page.locator('input[name=trackingId]').fill(trackingId)
    await page.locator('input[name=email]').fill(email)
    await solveAltcha(page)
    await page.getByRole('button', { name: 'Kirim tautan' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Jika ID pelacakan' })).toBeVisible({
      timeout: 30_000,
    })
    const sent = named(
      eventsOf(v, { name: 'ticket_track_requested', min: 1 }),
      'v',
      'ticket_track_requested',
    )
    expect(sent.map((e) => e.path)).toEqual(['/support/track'])
    expect(errors).toEqual([])
  })

  test('an incident report records incident_reported', async () => {
    const { page, errors } = portal
    await page.goto(`${CSIRT}/report-incident`)
    const form = page.locator('#incident-form form')
    await form.locator('input[name=name]').fill('E2E Analytics')
    await form.locator('input[name=email]').fill(email)
    await form.locator('input[name=organization]').fill('PT QA DF18')
    await form.locator('select[name=incidentType]').selectOption('web_defacement')
    await form.locator('input[name=occurredAt]').fill('2026-10-15T09:30')
    await form.locator('select[name=timezone]').selectOption('WIB')
    await form.locator('input[name=ongoing][value=no]').check()
    await form.locator('input[name=impact][value=high]').check()
    await form.locator('input[name=subject]').fill(`E2E analytics report ${stamp}`)
    await form
      .locator('textarea[name=description]')
      .fill(`Laporan uji analitik otomatis, abaikan (${stamp}).`)
    await form.locator('input[name=consent]').check()
    await solveAltcha(page)
    await form.getByRole('button', { name: 'Kirim laporan' }).click()
    await expect(page.locator('[data-tracking-id]')).toBeVisible({ timeout: 30_000 })
    const sent = named(eventsOf(v, { name: 'incident_reported', min: 1 }), 'v', 'incident_reported')
    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({
      meta: { site: 'csirt', locale: 'id' },
      path: '/report-incident',
      props: { kind: 'new', impact: 'high' },
    })
    expect(errors).toEqual([])
  })

  test('a verified registration records account_registered', async () => {
    const { page, errors } = portal
    await page.goto(`${WEB}/en/support/register`)
    await page.locator('input[name=name]').fill('E2E Analytics')
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.locator('input[name=consent]').check()
    await solveAltcha(page)
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'verification link' })).toBeVisible({
      timeout: 30_000,
    })
    // Nothing yet: the account only counts once the address is verified.
    expect(named(eventsOf(v), 'v', 'account_registered')).toEqual([])

    const mail = helper<Mail | null>('outbox', { to: email, subject: 'Verify your email' })
    // A full page load: the event is queued until m.js has loaded.
    await page.goto(linkFrom(mail, /\/api\/auth\/verify-email\?token=/))
    await page.waitForURL(/\/en\/support\?verified=1$/)
    const sent = named(
      eventsOf(v, { name: 'account_registered', min: 1 }),
      'v',
      'account_registered',
    )
    expect(sent.map((e) => `${e.meta.locale} ${e.path}`)).toEqual(['en /support'])
    expect(errors).toEqual([])
  })
})

test('neither IP addresses nor user agents are stored', () => {
  const needles = [
    ...visitors.map((v) => v.ip).filter((ip) => ip !== 'unknown'),
    UA,
    'Googlebot',
    secret,
    email,
  ]
  const own = eventsOf(visitors)
  expect(own.length).toBeGreaterThan(30)
  const stored = JSON.stringify(own).toLowerCase()
  for (const needle of needles) expect(stored).not.toContain(needle.toLowerCase())
  // Every event of the last three hours, any field (real visitors' too).
  const { scanned, hits } = db<{ scanned: number; hits: unknown[] }>('scan', {
    needles,
    minutes: 180,
  })
  expect(scanned).toBeGreaterThanOrEqual(own.length)
  expect(hits).toEqual([])
})

test('daily rollups match the raw events', () => {
  type Counts = { pageviews: number; events: number }
  const result = db<{
    stable: boolean
    compared: { scope: { site: string; locale: string }; rollup: Counts; raw: Counts }[]
    own: {
      totals: ({ site: string; locale: string; visitors: number; visits: number } & Counts)[]
      raw: Counts & { visitors: number; corporate: number; csirt: number; en: number }
    }
  }>('rollup', { visitors })
  expect(result.stable, 'raw events kept arriving during the rollup').toBe(true)
  for (const { scope, rollup, raw } of result.compared)
    expect(rollup, `${scope.site}/${scope.locale}`).toEqual(raw)

  // The test visitors on their own (same rollup code, no real traffic mixed in).
  const total = (site: string, locale: string) =>
    result.own.totals.find((t) => t.site === site && t.locale === locale)
  const { raw } = result.own
  expect(total('*', '*')).toMatchObject({
    pageviews: raw.pageviews,
    events: raw.events,
    visitors: raw.visitors,
  })
  expect(total('*', '*')!.visits).toBeGreaterThanOrEqual(raw.visitors)
  expect(total('corporate', '*')?.pageviews).toBe(raw.corporate)
  expect(total('csirt', '*')?.pageviews).toBe(raw.csirt)
  expect(total('*', 'en')?.pageviews).toBe(raw.en)
})
