import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import {
  CSIRT,
  freshContext,
  helper,
  linkFrom,
  screenshot,
  solveAltcha,
  WEB,
  type Mail,
} from './utils'

/**
 * DF18-CSIRT incident reports end to end, against the running dev server and its database:
 * form on the CSIRT host → validation → report with a PGP attachment → emails (reporter + sirt@) →
 * update to the same report → "View report" on the main host → resolve → satisfaction rating once.
 * Everything created is deleted in afterAll. Set E2E_SCREENSHOT_DIR to also save screenshots.
 */

const stamp = Date.now().toString(36)
const email = `e2e-incident-${stamp}@df18.test`
const subject = `E2E defacement ${stamp}`
const description = `Halaman depan www.example.co.id diganti tampilan peretas (${stamp}).\nTerlihat sejak pagi.`
/** One unbroken long URL: the panel has to wrap it on a phone. */
const assets = `www.example.co.id\n203.0.113.10\nhttps://www.example.co.id/wp-content/uploads/2026/10/shell-${'x'.repeat(60)}.php`
const pgpEvidence = [
  '-----BEGIN PGP MESSAGE-----',
  '',
  'hQEMA+XthsF3d7B1AQf/Z2VuZXJhdGVkLWZvci1lMmUtdGVzdHMtb25seQ==',
  '=e2eX',
  '-----END PGP MESSAGE-----',
  '',
].join('\n')

type Report = {
  id: string
  category: string
  priority: string
  channel: string
  status: string
  subject: string
  incident: Record<string, string>
  csat: { rating: number; comment?: string } | null
  replies: { body: string; attachments: number }[]
  files: { filename: string; internal: boolean }[]
  emails: { to: string[]; subject: string }[]
}

test.describe.configure({ mode: 'serial' })

let trackingId = ''
let reporter: { context: BrowserContext; page: Page; errors: string[] }

test.beforeAll(async ({ browser }) => {
  reporter = await freshContext(browser, { viewport: { width: 1360, height: 900 } })
})

test.afterAll(async () => {
  await reporter?.context.close()
  const stats = helper<Record<string, number>>('cleanup', { emails: [email] })
  console.info('incident e2e cleanup:', JSON.stringify(stats))
})

/** Values every valid report needs (reporter, incident, description); `page` is on the form. */
async function fillReport(
  page: Page,
  {
    incidentType = 'web_defacement',
    impact = 'high',
  }: { incidentType?: string; impact?: string } = {},
) {
  await page.locator('input[name=name]').fill('E2E Reporter')
  await page.locator('input[name=email]').fill(email.toUpperCase())
  await page.locator('input[name=organization]').fill('PT QA DF18')
  await page.locator('select[name=incidentType]').selectOption(incidentType)
  await page.locator('input[name=occurredAt]').fill('2026-10-15T09:30')
  await page.locator('input[name=detectedAt]').fill('2026-10-15T10:05')
  await page.locator('select[name=timezone]').selectOption('WITA')
  await page.locator(`input[name=ongoing][value=yes]`).check()
  await page.locator(`input[name=impact][value=${impact}]`).check()
  await page.locator('input[name=subject]').fill(subject)
  await page.locator('textarea[name=description]').fill(description)
  await page.locator('input[name=consent]').check()
}

/** A form control by name (the page also has `<meta name=description>`). */
const describedBy = (page: Page, name: string) =>
  page.locator('#incident-form form').locator(`[name=${name}]`).first()

test('the form renders on the CSIRT host in both locales, without cookies', async ({ browser }) => {
  const { context, page, errors } = await freshContext(browser)
  for (const [path, heading, button] of [
    ['/report-incident', 'Laporkan insiden ke DF18-CSIRT', 'Isi formulir laporan'],
    ['/en/report-incident', 'Report an incident to DF18-CSIRT', 'Fill in the report form'],
  ]) {
    const response = await page.goto(`${CSIRT}${path}`, { waitUntil: 'networkidle' })
    expect(response?.status(), path).toBe(200)
    const section = page.locator('section#incident-form')
    await expect(section.getByRole('heading', { level: 2, name: heading })).toBeVisible()
    await expect(section.locator('form select[name=tlp]')).toHaveValue('amber')

    // The hero button jumps to the form; the heading stays clear of the sticky header.
    await page.getByRole('link', { name: button }).click()
    await page.waitForURL(/#incident-form$/)
    await page.waitForTimeout(300)
    const header = await page.locator('header').first().boundingBox()
    const title = section.getByRole('heading', { level: 2, name: heading })
    await expect(title).toBeInViewport()
    expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(header!.y + header!.height)
  }
  expect(await context.cookies()).toEqual([])
  expect(errors).toEqual([])
  await context.close()
})

test('conditional and invalid fields get localized errors', async ({ browser }) => {
  const { context, page, errors } = await freshContext(browser)
  await page.goto(`${CSIRT}/report-incident`)
  const form = page.locator('#incident-form form')

  // Indonesian: nothing filled in, but the conditional fields switched on.
  await form.locator('input[name=reportType][value=update]').check()
  await form.locator('select[name=incidentType]').selectOption('other')
  await expect(form.locator('input[name=relatedTrackingId]')).toBeVisible()
  await expect(form.locator('input[name=incidentTypeOther]')).toBeVisible()
  await form.getByRole('button', { name: 'Kirim laporan' }).click()
  await expect(form.getByRole('alert').filter({ hasText: 'Periksa kembali' })).toBeVisible({
    timeout: 30_000,
  })
  for (const name of [
    'name',
    'email',
    'organization',
    'relatedTrackingId',
    'incidentTypeOther',
    'occurredAt',
    'subject',
    'description',
  ]) {
    await expect(describedBy(page, name), name).toHaveAttribute('aria-invalid', 'true')
    await expect(describedBy(page, name), name).toHaveAccessibleDescription(/Wajib diisi/)
  }
  for (const group of ['Apakah insiden masih berlangsung?', 'Dampak'])
    await expect(page.getByRole('radiogroup', { name: group })).toHaveAccessibleDescription(
      /Pilih salah satu opsi/,
    )
  await expect(form.locator('input[name=consent]')).toHaveAccessibleDescription(/persetujuan/)
  // The first field to fix gets focus.
  await expect(form.locator('input[name=name]')).toBeFocused()

  // English: malformed tracking ID, times in the wrong order or in the future, short texts.
  await page.goto(`${CSIRT}/en/report-incident?update=nonsense-id`)
  await expect(form.locator('input[name=reportType][value=update]')).toBeChecked()
  await expect(form.locator('input[name=relatedTrackingId]')).toHaveValue('NONSENSE-ID')
  await fillReport(page)
  await form.locator('input[name=detectedAt]').fill('2026-10-15T08:00')
  await form.locator('input[name=subject]').fill('Hi')
  await form.locator('textarea[name=description]').fill('Too short')
  await form.getByRole('button', { name: 'Submit report' }).click()
  await expect(form.getByRole('alert').filter({ hasText: 'check the highlighted' })).toBeVisible({
    timeout: 30_000,
  })
  await expect(describedBy(page, 'relatedTrackingId')).toHaveAccessibleDescription(
    /doesn’t look like a tracking ID/,
  )
  await expect(describedBy(page, 'detectedAt')).toHaveAccessibleDescription(
    /can’t be earlier than the incident/,
  )
  await expect(describedBy(page, 'subject')).toHaveAccessibleDescription(/at least 5 characters/)
  await expect(describedBy(page, 'description')).toHaveAccessibleDescription(
    /at least 20 characters/,
  )
  await form.locator('input[name=occurredAt]').fill('2099-01-01T00:00')
  await form.locator('input[name=detectedAt]').fill('')
  await form.getByRole('button', { name: 'Submit report' }).click()
  await expect(describedBy(page, 'occurredAt')).toHaveAccessibleDescription(/in the future/, {
    timeout: 30_000,
  })
  // Typed values survive the round trip.
  await expect(form.locator('input[name=organization]')).toHaveValue('PT QA DF18')
  expect(await context.cookies()).toEqual([])
  expect(errors).toEqual([])
  await context.close()
})

test('a complete report with a PGP attachment gets a tracking ID', async () => {
  const { page, errors } = reporter
  await page.goto(`${CSIRT}/report-incident`)
  const form = page.locator('#incident-form form')
  await fillReport(page)
  await form.locator('input[name=phone]').fill('+62 812 0000 0000')
  await form.locator('input[name=position]').fill('IT Security Lead')
  await form.locator('textarea[name=impactDescription]').fill('Situs publik tidak bisa diakses.')
  await form.locator('textarea[name=affectedAssets]').fill(assets)
  await form.locator('textarea[name=actionsTaken]').fill('Server diisolasi dari jaringan.')

  // TLP:RED recommends the PGP-encrypted email channel.
  await form.locator('select[name=tlp]').selectOption('red')
  const red = form.getByRole('alert').filter({ hasText: 'TLP:RED' })
  await expect(red).toBeVisible()
  await expect(red.getByRole('link', { name: 'sirt@csirt.df18.co.id' })).toHaveAttribute(
    'href',
    'mailto:sirt@csirt.df18.co.id',
  )
  await expect(red.getByRole('link', { name: /kunci PGP/ })).toHaveAttribute(
    'href',
    `${CSIRT}/pgp-key.asc`,
  )
  await expect(form.getByRole('link', { name: /TLP 2.0/ })).toHaveAttribute(
    'href',
    'https://www.first.org/tlp/',
  )

  await form.locator('input[name=files]').setInputFiles({
    name: 'bukti.asc',
    mimeType: 'application/pgp-encrypted',
    buffer: Buffer.from(pgpEvidence),
  })
  await solveAltcha(page)
  await screenshot(page, 'csirt-form-desktop-dark-id')
  await form.getByRole('button', { name: 'Kirim laporan' }).click()

  const success = page
    .locator('#incident-form [role=status]')
    .filter({ hasText: 'Laporan diterima' })
  await expect(success).toBeVisible({ timeout: 30_000 })
  trackingId = (await success.locator('[data-tracking-id]').textContent()) ?? ''
  expect(trackingId).toMatch(/^DF-[0-9A-Z]{4}-[0-9A-Z]{4}$/)
  await expect(success).toContainText(email)
  await expect(success).toContainText('24/7')
  await expect(success.getByRole('link', { name: 'Lihat laporan' })).toHaveAttribute(
    'href',
    new RegExp(`^${WEB}/support/access\\?t=${trackingId}\\.`),
  )
  await expect(success).toBeFocused()
  await screenshot(page, 'csirt-success-desktop-dark-id')

  const report = helper<Report>('incident', { trackingId })
  expect(report.category).toBe('csirt-incident')
  expect(report.priority).toBe('high') // = impact
  expect(report.channel).toBe('csirt')
  expect(report.subject).toBe(`[Web defacement] ${subject}`)
  expect(report.incident).toMatchObject({
    reportType: 'incident',
    incidentType: 'web_defacement',
    occurredLocal: '2026-10-15T09:30',
    occurredAt: '2026-10-15T01:30:00.000Z', // WITA = UTC+8
    timezone: 'WITA',
    ongoing: 'yes',
    impact: 'high',
    tlp: 'red',
    organization: 'PT QA DF18',
    position: 'IT Security Lead',
  })
  expect(report.files).toEqual([
    expect.objectContaining({ filename: 'bukti.asc', internal: false }),
  ])
  const toReporter = report.emails.find((m) => m.to.includes(email))
  expect(toReporter?.subject).toBe(`[${trackingId}] Laporan insiden diterima — DF18-CSIRT`)
  const toSirt = report.emails.find((m) => m.to.includes('sirt@csirt.df18.co.id'))
  expect(toSirt?.subject).toMatch(/\[TLP:RED\] Laporan insiden: \[Web defacement\]/)
  // No cookie on the CSIRT host: the private link sets it on the main host.
  expect(await reporter.context.cookies(CSIRT)).toEqual([])
  expect(errors).toEqual([])
})

test('an update with the tracking ID and the same email joins the report (mobile, EN)', async ({
  browser,
}) => {
  const { context, page, errors } = await freshContext(browser, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    colorScheme: 'light',
  })
  await context.addInitScript(() => localStorage.setItem('df18-theme', 'light'))
  await page.goto(`${CSIRT}/en/report-incident?update=${trackingId.toLowerCase()}#incident-form`)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const form = page.locator('#incident-form form')
  await expect(form.locator('input[name=reportType][value=update]')).toBeChecked()
  await fillReport(page, { impact: 'critical' })
  await form
    .locator('textarea[name=description]')
    .fill(`Update ${stamp}: the defacement is back after a restore.`)
  await solveAltcha(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await screenshot(page, 'csirt-form-mobile-light-en')
  await form.getByRole('button', { name: 'Submit report' }).click()

  const success = page
    .locator('#incident-form [role=status]')
    .filter({ hasText: 'Update received' })
  await expect(success).toBeVisible({ timeout: 30_000 })
  await expect(success.locator('[data-tracking-id]')).toHaveText(trackingId)
  await expect(success).toContainText(`added to the existing report ${trackingId}`)
  // Knowing a tracking ID + email is not mailbox access: no private link for updates.
  await expect(success.getByRole('link', { name: 'View report' })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await screenshot(page, 'csirt-success-mobile-light-en')

  const report = helper<Report>('incident', { trackingId })
  expect(report.replies).toHaveLength(2)
  expect(report.replies[1]!.body).toMatch(/^Incident report update \(submitted through the public form\)\n/)
  expect(report.replies[1]!.body).toContain(`Update ${stamp}`)
  expect(report.priority).toBe('high') // the update doesn't re-prioritize
  expect(errors).toEqual([])
  await context.close()
})

test('"View report" opens the report on the main host with the incident panel', async ({
  browser,
}) => {
  const { page, errors } = reporter
  await page.getByRole('link', { name: 'Lihat laporan' }).click()
  await page.waitForURL(`${WEB}/support/tickets/${trackingId}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`[Web defacement] ${subject}`)
  const panel = page.locator('section[aria-labelledby=incident-title]')
  await expect(panel.getByRole('heading', { name: 'Rincian insiden' })).toBeVisible()
  await expect(panel).toContainText('Insiden siber (sedang atau telah terjadi)')
  await expect(panel).toContainText('15 Okt 2026, 09.30 WITA')
  await expect(panel).toContainText('15 Okt 2026, 10.05 WITA')
  await expect(panel).toContainText('Ya, masih berlangsung')
  await expect(panel).toContainText('Tinggi')
  await expect(panel.getByText('TLP:RED', { exact: true })).toBeVisible()
  await expect(panel).toContainText('PT QA DF18 · IT Security Lead')
  await expect(panel).toContainText('203.0.113.10')
  await expect(panel).toContainText('Server diisolasi dari jaringan.')
  // Indicators are plain text, never links.
  await expect(panel.getByRole('link')).toHaveCount(0)
  await expect(page.getByText('bukti.asc')).toBeVisible()
  await expect(page.getByText(`Update ${stamp}`)).toBeVisible()
  await expect(page.locator('#csat')).toHaveCount(0) // not resolved yet
  const grant = (await reporter.context.cookies(WEB)).find((c) => c.name === 'df18_support_access')
  expect(grant?.httpOnly).toBe(true)

  // Same report on a phone: nothing overflows (long indicators wrap).
  const phone = await freshContext(browser, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
  })
  await phone.context.addCookies([grant!])
  await phone.page.goto(`${WEB}/support/tickets/${trackingId}`)
  await expect(phone.page.getByRole('heading', { name: 'Rincian insiden' })).toBeVisible()
  expect(await phone.page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    390,
  )
  expect(phone.errors).toEqual([])
  await phone.context.close()
  expect(errors).toEqual([])
})

test('after resolution the reporter rates the ticket once', async () => {
  const { context, page, errors } = reporter
  const resolvedAt = new Date().toISOString()
  helper('resolve', { trackingId })
  // The resolved email links straight to the rating form.
  const mail = helper<Mail | null>('outbox', { to: email, subject: trackingId, after: resolvedAt })
  const rateLink = linkFrom(mail, /\/support\/access\?t=.+#csat$/)
  await page.goto(rateLink)
  await page.waitForURL(`${WEB}/support/tickets/${trackingId}#csat`)
  const csat = page.locator('section#csat')
  await expect(csat.getByRole('heading', { name: 'Bagaimana penanganan kami?' })).toBeInViewport()
  await screenshot(page, 'ticket-incident-csat-desktop-dark')

  // A second tab with the same form, used after the rating is in.
  const stale = await context.newPage()
  await stale.goto(`${WEB}/support/tickets/${trackingId}`)
  const staleForm = stale.locator('section#csat form')
  await staleForm.getByRole('button', { name: 'Kirim penilaian' }).click()
  await expect(
    stale.getByRole('radiogroup', { name: 'Penilaian Anda' }),
  ).toHaveAccessibleDescription('Pilih nilai 1 sampai 5', { timeout: 30_000 })

  // Keyboard only: Tab into the stars, arrows to 4.
  const first = csat.getByRole('radio', { name: '1 dari 5 — Sangat tidak puas' })
  await first.focus()
  await page.keyboard.press('Space')
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
  await expect(csat.getByRole('radio', { name: '4 dari 5 — Puas' })).toBeChecked()
  await csat.locator('textarea[name=comment]').fill(`Respons cepat dan jelas (${stamp}).`)
  await csat.getByRole('button', { name: 'Kirim penilaian' }).click()
  await page.waitForURL(`${WEB}/support/tickets/${trackingId}?notice=rated#csat`)
  await expect(csat.getByRole('heading', { name: 'Terima kasih atas masukan Anda' })).toBeVisible()
  await expect(csat).toContainText('Anda memberi nilai 4/5 — terima kasih.')
  await expect(csat).toContainText(`Respons cepat dan jelas (${stamp}).`)
  await expect(csat.locator('form')).toHaveCount(0)
  await screenshot(page, 'ticket-rated-desktop-dark')

  // The stale tab can't rate again.
  await staleForm.getByRole('radio', { name: '5 dari 5 — Sangat puas' }).check({ force: true })
  await staleForm.getByRole('button', { name: 'Kirim penilaian' }).click()
  await expect(staleForm.getByRole('alert')).toHaveText(
    'Anda sudah memberi penilaian untuk tiket ini.',
    { timeout: 30_000 },
  )
  const report = helper<Report>('incident', { trackingId })
  expect(report.status).toBe('resolved')
  expect(report.csat).toEqual({ rating: 4, comment: `Respons cepat dan jelas (${stamp}).` })
  await stale.close()
  expect(errors).toEqual([])
})
