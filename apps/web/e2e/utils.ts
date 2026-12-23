import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test'

/** Shared plumbing of the support/CSIRT e2e specs (database helper, captcha, console watch). */

export const WEB = process.env.WEB_URL ?? 'http://df18.localhost:3000'
export const CSIRT = process.env.CSIRT_URL ?? 'http://csirt.df18.localhost:3000'

const here = path.dirname(fileURLToPath(import.meta.url))
const webDir = path.resolve(here, '..')
const tsx = path.resolve(webDir, '../../node_modules/.bin/tsx')
const shots = process.env.E2E_SCREENSHOT_DIR

/**
 * Run a command of a database-side helper script (`support-helper.ts` unless another is named) and
 * return its result.
 */
export function helper<T>(
  command: string,
  args: Record<string, unknown>,
  script = 'support-helper.ts',
): T {
  const out = execFileSync(tsx, [path.join(here, script), command, JSON.stringify(args)], {
    cwd: webDir,
    encoding: 'utf8',
    env: process.env,
  })
  const line = out.split('\n').find((l) => l.startsWith('__RESULT__'))
  if (!line) throw new Error(`${script} ${command}: no result\n${out}`)
  return JSON.parse(line.slice('__RESULT__'.length)) as T
}

export type Mail = {
  subject: string
  html: string
  text: string
  ref?: { kind: string; id: string }
}

/** First link in an outbox email whose URL matches. */
export function linkFrom(mail: Mail | null, pattern: RegExp): string {
  const hrefs = [...(mail?.html ?? '').matchAll(/href="([^"]+)"/g)].map((m) =>
    m[1]!.replace(/&amp;/g, '&'),
  )
  const found = hrefs.find((h) => pattern.test(h))
  if (!found) throw new Error(`no link matching ${pattern} in "${mail?.subject}"`)
  return found
}

/** Console errors (CSP violations included) for every page of a context. */
export function watch(context: BrowserContext) {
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

export async function freshContext(
  browser: Browser,
  options: Parameters<Browser['newContext']>[0] = {},
) {
  const context = await browser.newContext(options)
  return { context, errors: watch(context), page: await context.newPage() }
}

/**
 * The widget starts solving as soon as something in its form gets focus (auto="onfocus"); click it
 * only if that hasn't happened yet, then wait for the proof-of-work payload.
 */
export async function solveAltcha(page: Page) {
  const widget = page.locator('altcha-widget')
  const payload = page.locator('input[name=altcha]')
  await widget.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  if (await widget.locator('[data-state="unverified"]').count()) {
    const checkbox = widget.locator('input[type=checkbox]')
    // Under load the widget can re-render mid-click; don't let one click wait out the test.
    await checkbox.click({ timeout: 10_000 }).catch(() => checkbox.click({ force: true }))
  }
  await expect(payload).toHaveValue(/.{20,}/, { timeout: 30_000 })
}

/**
 * Full-page screenshot when E2E_SCREENSHOT_DIR is set, taken from the top so the sticky header
 * isn't painted halfway down the page; the scroll position is restored afterwards.
 */
export async function screenshot(page: Page, name: string) {
  if (!shots) return
  const y = await page.evaluate(() => window.scrollY)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(200)
  await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: true })
  await page.evaluate((top) => window.scrollTo(0, top), y)
}
