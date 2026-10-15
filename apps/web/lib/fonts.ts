import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google'

// Self-hosted at build time by next/font; no requests to Google at runtime (CSP font-src 'self').
export const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display-family',
  display: 'swap',
})

export const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans-family',
  display: 'swap',
})

export const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono-family',
  display: 'swap',
})
