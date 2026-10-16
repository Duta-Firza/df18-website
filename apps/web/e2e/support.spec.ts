import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'

/**
 * Support portal end to end, against the running dev server and its database:
 * guest ticket → grant → access link → track → registration → My tickets → staff reply vs internal
 * note → downloads → close/reopen → sign out/in. Everything created is deleted in afterAll.
 * Set E2E_SCREENSHOT_DIR to also save screenshots (desktop dark + mobile light).
 */

const WEB = process.env.WEB_URL ?? 'http://df18.localhost:3000'
const here = path.dirname(fileURLToPath(import.meta.url))
const webDir = path.resolve(here, '..')
const tsx = path.resolve(webDir, '../../node_modules/.bin/tsx')
const shots = process.env.E2E_SCREENSHOT_DIR

function helper<T>(command: string, args: Record<string, unknown>): T {
  const out = execFileSync(
    tsx,
    [path.join(here, 'support-helper.ts'), command, JSON.stringify(args)],
    {
      cwd: webDir,
      encoding: 'utf8',
      env: process.env,
    },
  )
  const line = out.split('\n').find((l) => l.startsWith('__RESULT__'))
  if (!line) throw new Error(`support-helper ${command}: no result\n${out}`)
  return JSON.parse(line.slice('__RESULT__'.length)) as T
}

type Mail = { subject: string; html: string; text: string; ref?: { kind: string; id: string } }

/** First link in an outbox email whose URL matches. */
function linkFrom(mail: Mail | null, pattern: RegExp): string {
  const hrefs = [...(mail?.html ?? '').matchAll(/href="([^"]+)"/g)].map((m) =>
    m[1]!.replace(/&amp;/g, '&'),
  )
  const found = hrefs.find((h) => pattern.test(h))
  if (!found) throw new Error(`no link matching ${pattern} in "${mail?.subject}"`)
  return found
}

const stamp = Date.now().toString(36)
const email = `e2e-support-${stamp}@df18.test`
/** Tracks the ticket with the wrong address (only rate-limit counters to clean up). */
const otherEmail = `e2e-support-other-${stamp}@df18.test`
const password = `Df18-e2e-${stamp}-Qv7#wLp2`
const subject = `E2E portal check ${stamp}`
const firstMessage = `Halo tim DF18,\nini pesan uji otomatis.\nDetail: https://example.com/status?id=${stamp}`
const startedAt = new Date().toISOString()

/** Console errors (CSP violations included) for every page of a context. */
function watch(context: BrowserContext) {
  const errors: string[] = []
  const attach = (page: Page) => {
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`${page.url()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`))
  }
  context.pages().forEach(attach)
  context.on('page', attach)
  return errors
}

async function freshContext(browser: Browser, options: Parameters<Browser['newContext']>[0] = {}) {
  const context = await browser.newContext(options)
  return { context, errors: watch(context), page: await context.newPage() }
}

/**
 * The widget starts solving as soon as something in its form gets focus (auto="onfocus"); click it
 * only if that hasn't happened yet, then wait for the proof-of-work payload.
 */
async function solveAltcha(page: Page) {
  const widget = page.locator('altcha-widget')
  const payload = page.locator('input[name=altcha]')
  await widget.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  if (await widget.locator('[data-state="unverified"]').count())
    await widget.locator('input[type=checkbox]').click()
  await expect(payload).toHaveValue(/.{20,}/, { timeout: 30_000 })
}

async function screenshot(page: Page, name: string) {
  if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: true })
}

test.describe.configure({ mode: 'serial' })

let trackingId = ''
let ticketUrl = ''
let guest: { context: BrowserContext; page: Page; errors: string[] }
let customer: { context: BrowserContext; page: Page; errors: string[] }

test.beforeAll(async ({ browser }) => {
  guest = await freshContext(browser, { viewport: { width: 1360, height: 900 } })
})

test.afterAll(async () => {
  await guest?.context.close()
  await customer?.context.close()
  const stats = helper<Record<string, number>>('cleanup', { emails: [email, otherEmail] })
  console.info('support e2e cleanup:', JSON.stringify(stats))
})

test('every portal page renders in both locales without console errors', async ({ browser }) => {
  const { context, page, errors } = await freshContext(browser)
  const pages: [string, number][] = [
    ['/support', 200],
    ['/support/new', 200],
    ['/support/track', 200],
    ['/support/login', 200],
    ['/support/register', 200],
    ['/support/forgot-password', 200],
    ['/support/reset-password', 200],
    ['/support/account', 200], // → sign-in page
    ['/support/tickets/DF-0000-0000', 404],
  ]
  for (const prefix of ['', '/en']) {
    for (const [path, status] of pages) {
      const response = await page.goto(`${WEB}${prefix}${path}`, { waitUntil: 'networkidle' })
      expect(response?.status(), `${prefix}${path}`).toBe(status)
      await expect(page.locator('h1').first()).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('lang', prefix ? 'en' : 'id')
    }
  }
  expect(await context.cookies()).toEqual([])
  expect(errors.filter((e) => !/status of 404/.test(e))).toEqual([])
  await context.close()
})

test('a guest opens a ticket and lands on it', async () => {
  const { page, errors } = guest
  const response = await page.goto(`${WEB}/support`)
  expect(response?.status()).toBe(200)
  expect(await guest.context.cookies()).toEqual([]) // no cookies for anonymous visitors
  await page.getByRole('link', { name: 'Tiket baru' }).first().click()
  await page.waitForURL('**/support/new')

  await page.locator('input[name=name]').fill('E2E Guest')
  await page.locator('input[name=company]').fill('QA DF18')
  await page.locator('input[name=email]').fill(email.toUpperCase())
  await page.locator('select[name=categoryId]').selectOption({ index: 1 })
  await page.getByLabel(/^Tinggi/).check()
  await page.locator('input[name=subject]').fill(subject)
  await page.locator('textarea[name=message]').fill(firstMessage)
  await page.locator('input[name=files]').setInputFiles({
    name: 'server-log.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from(`2026-10-16 10:00:00 ERROR something broke (${stamp})\n`),
  })
  await page.locator('input[name=consent]').check()
  await solveAltcha(page)
  await screenshot(page, 'desktop-dark-new-ticket')
  await page.getByRole('button', { name: 'Kirim tiket' }).click()

  await page.waitForURL(/\/support\/tickets\/DF-[0-9A-Z]{4}-[0-9A-Z]{4}\?created=1$/, {
    timeout: 30_000,
  })
  ticketUrl = page.url().split('?')[0]!
  trackingId = ticketUrl.split('/').pop()!
  await expect(page.getByRole('status').filter({ hasText: trackingId })).toContainText(email)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(subject)
  await expect(page.getByText('Diterima').first()).toBeVisible() // customer wording of "new"
  await expect(
    page.getByRole('link', { name: 'https://example.com/status?id=' + stamp }),
  ).toHaveAttribute('rel', /noopener.*nofollow/)
  await expect(page.getByText('server-log.txt')).toBeVisible()

  const grant = (await guest.context.cookies()).find((c) => c.name === 'df18_support_access')
  expect(grant?.httpOnly).toBe(true)
  expect(grant?.sameSite).toBe('Lax')
  expect(errors).toEqual([])
})

test('the grant lets the guest reply', async () => {
  const { page, errors } = guest
  const reply = `Balasan tamu ${stamp}`
  await page.locator('textarea[name=message]').fill(reply)
  await page.getByRole('button', { name: 'Kirim balasan' }).click()
  await expect(page.getByText('Balasan Anda telah terkirim.')).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('article').filter({ hasText: reply })).toBeVisible()
  await expect(page.locator('textarea[name=message]')).toHaveValue('')
  expect(errors).toEqual([])
})

test('a disguised executable is rejected with a message', async () => {
  const { page, errors } = guest
  await page.locator('textarea[name=message]').fill('Ini fakturnya.')
  await page.locator('input[name=files]').setInputFiles({
    name: 'invoice.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.concat([Buffer.from('MZ'), Buffer.alloc(512, 0x90)]),
  })
  await page.getByRole('button', { name: 'Kirim balasan' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'invoice.pdf' })).toBeVisible({
    timeout: 30_000,
  })
  await expect(page.locator('textarea[name=message]')).toHaveValue('Ini fakturnya.')
  const files = helper<{ files: { filename: string }[] }>('ticket', { trackingId }).files
  expect(files.map((f) => f.filename)).toEqual(['server-log.txt'])
  expect(errors).toEqual([])
})

test('another browser cannot open the ticket', async ({ browser }) => {
  const { context, page, errors } = await freshContext(browser)
  const response = await page.goto(ticketUrl)
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Tiket tidak ditemukan' })).toBeVisible()
  await expect(page.getByText(subject)).toHaveCount(0)
  // A ticket that doesn't exist looks exactly the same.
  const missing = await page.goto(`${WEB}/support/tickets/DF-0000-0000`)
  expect(missing?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Tiket tidak ditemukan' })).toBeVisible()
  // Files of the ticket aren't reachable either.
  const { files } = helper<{ files: { id: string }[] }>('ticket', { trackingId })
  expect((await page.request.get(`${WEB}/api/support/files/${files[0]!.id}`)).status()).toBe(404)
  expect(errors.filter((e) => !/status of 404/.test(e))).toEqual([])
  await context.close()
})

test('the emailed access link grants access; a bad link does not', async ({ browser }) => {
  const mail = helper<Mail | null>('outbox', { to: email, subject: trackingId, after: startedAt })
  const link = linkFrom(mail, /\/support\/access\?t=/)
  const { context, page, errors } = await freshContext(browser)
  await page.goto(link)
  await page.waitForURL(ticketUrl)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(subject)
  expect(page.url()).not.toContain('t=')

  await page.goto(`${WEB}/support/access?t=${trackingId}.${'A'.repeat(32)}`)
  await page.waitForURL(/\/support\/track\?link=invalid$/)
  await expect(page.getByRole('alert').filter({ hasText: 'tidak valid' })).toBeVisible()
  expect(errors).toEqual([])
  await context.close()
})

test('the track form always answers neutrally (English)', async ({ browser }) => {
  const { context, page, errors } = await freshContext(browser)
  const neutral = 'If the tracking ID and email address match a ticket'
  await page.goto(`${WEB}/en/support/track`)
  await page.locator('input[name=trackingId]').fill(trackingId.toLowerCase().replace(/-/g, ' '))
  await page.locator('input[name=email]').fill(email)
  await solveAltcha(page)
  await page.getByRole('button', { name: 'Email me a link' }).click()
  await expect(page.getByRole('status').filter({ hasText: neutral })).toBeVisible({
    timeout: 30_000,
  })
  await expect
    .poll(() => helper<Mail | null>('outbox', { to: email })?.ref?.kind)
    .toBe('ticket-access')

  await page.getByRole('button', { name: 'Track another ticket' }).click()
  await page.locator('input[name=trackingId]').fill(trackingId)
  await page.locator('input[name=email]').fill(otherEmail)
  await solveAltcha(page)
  await page.getByRole('button', { name: 'Email me a link' }).click()
  await expect(page.getByRole('status').filter({ hasText: neutral })).toBeVisible({
    timeout: 30_000,
  })
  expect(errors).toEqual([])
  await context.close()
})

test('a customer registers, verifies and sees the earlier guest ticket', async ({ browser }) => {
  customer = await freshContext(browser, { viewport: { width: 1360, height: 900 } })
  const { page, errors } = customer
  await page.goto(`${WEB}/en/support/register`)
  await page.locator('input[name=name]').fill('E2E Customer')
  await page.locator('input[name=email]').fill(email)
  await page.locator('input[name=password]').fill(password)
  await page.locator('input[name=company]').fill('QA DF18')
  await page.locator('input[name=consent]').check()
  await solveAltcha(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'verification link' })).toBeVisible({
    timeout: 30_000,
  })

  const mail = helper<Mail | null>('outbox', { to: email, subject: 'Verify your email' })
  await page.goto(linkFrom(mail, /\/api\/auth\/verify-email\?token=/))
  await page.waitForURL(/\/en\/support\?verified=1$/)
  await expect(page.getByText('Your email address is verified')).toBeVisible()
  const row = page.locator('#my-tickets a').filter({ hasText: trackingId })
  await expect(row).toBeVisible()
  await expect(row).toContainText(subject)
  await screenshot(page, 'desktop-dark-my-tickets')
  expect(errors).toEqual([])
})

test('internal notes stay internal; public staff replies show up', async () => {
  const { page, errors } = customer
  const note = helper<{ fileIds: string[] }>('staff', {
    trackingId,
    body: `INTERNAL NOTE ${stamp} — do not show`,
    internal: true,
    file: { name: 'internal-notes.txt', text: 'secret analyst notes\n' },
  })
  helper('staff', {
    trackingId,
    body: `Terima kasih, kami sedang memeriksa ${stamp}.\nMohon kirim log tambahan.`,
    internal: false,
  })
  expect(note.fileIds).toHaveLength(1)

  await page.goto(ticketUrl.replace('/support/', '/en/support/'))
  await expect(page.getByText('E2E Staff — DF18')).toBeVisible()
  await expect(page.getByText(`kami sedang memeriksa ${stamp}`)).toBeVisible()
  await expect(page.getByText(`INTERNAL NOTE ${stamp}`)).toHaveCount(0)
  await expect(page.getByText('internal-notes.txt')).toHaveCount(0)
  await expect(page.getByText('Awaiting your reply').first()).toBeVisible()
  await screenshot(page, 'desktop-dark-ticket')

  // Downloads: internal file → 404 even for the owner; public file → locked-down attachment.
  expect((await page.request.get(`${WEB}/api/support/files/${note.fileIds[0]}`)).status()).toBe(404)
  const { files } = helper<{ files: { id: string; filename: string; internal: boolean }[] }>(
    'ticket',
    {
      trackingId,
    },
  )
  const log = files.find((f) => f.filename === 'server-log.txt')!
  const download = await page.request.get(`${WEB}/api/support/files/${log.id}?inline=1`)
  expect(download.status()).toBe(200)
  const headers = download.headers()
  expect(headers['content-disposition']).toMatch(
    /^attachment; filename="server-log.txt"; filename\*=UTF-8''server-log.txt$/,
  )
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['content-security-policy']).toBe("default-src 'none'; sandbox")
  expect(headers['cache-control']).toBe('private, no-store')
  expect(await download.text()).toContain(stamp)
  expect(errors).toEqual([])
})

test('the customer closes and reopens the ticket', async () => {
  const { page, errors } = customer
  await page.getByRole('button', { name: 'Close ticket' }).click()
  await expect(page.getByText('The ticket is closed.')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('closed the ticket')).toBeVisible()
  await page.getByRole('button', { name: 'Reopen ticket' }).click()
  await expect(page.getByText('The ticket has been reopened.')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByText('In progress').first()).toBeVisible()
  expect(errors).toEqual([])
})

test('sign out, then sign in again with the password', async () => {
  const { page, errors } = customer
  await page.goto(`${WEB}/en/support/account`)
  await expect(page.getByRole('heading', { name: 'My account' })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out', exact: true }).click()
  await page.waitForURL(/\/en\/support\?signedout=1$/)
  await expect(page.locator('#my-tickets')).toHaveCount(0)

  await page.goto(`${WEB}/en/support/login`)
  await page.locator('input[name=email]').fill(email)
  await page.locator('input[name=password]').fill('wrong-password-123')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(
    page.getByRole('alert').filter({ hasText: 'Incorrect email or password' }),
  ).toBeVisible()
  await page.locator('input[name=password]').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/en\/support$/)
  await expect(page.locator('#my-tickets a').filter({ hasText: trackingId })).toBeVisible()
  expect(errors).toEqual([])
})

test('mobile, light theme', async ({ browser }) => {
  const { context, page, errors } = await freshContext(browser, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    colorScheme: 'light',
  })
  await context.addInitScript(() => localStorage.setItem('df18-theme', 'light'))
  await context.addCookies(
    (await customer.context.cookies()).filter((c) => c.name.startsWith('df18_cust')),
  )
  await page.goto(`${WEB}/support/new`)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await screenshot(page, 'mobile-light-new-ticket')
  await page.goto(ticketUrl)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(subject)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await screenshot(page, 'mobile-light-ticket')
  await page.goto(`${WEB}/support`)
  await screenshot(page, 'mobile-light-support')
  expect(errors).toEqual([])
  await context.close()
})
