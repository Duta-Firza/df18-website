import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end checks against a running site (pnpm dev or pnpm start).
 * WEB_URL / CSIRT_URL default to the local *.localhost hosts.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: process.env.WEB_URL ?? 'http://df18.localhost:3000', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
