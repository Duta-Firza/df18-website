import './globals.css'
import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import { ThemeScript } from '@df18/ui/components/theme-script'
import { Toaster } from '@/components/ui/toast'
import { display, mono, sans } from '@/lib/fonts'

export const metadata: Metadata = {
  title: { default: 'Admin DF18', template: '%s — Admin DF18' },
  robots: { index: false, follow: false },
}

export const viewport: Viewport = { themeColor: '#f3f6fa' }


export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  return (
    <html
      lang="id"
      data-theme="light"
      // Lets Next.js switch off CSS smooth scrolling while it restores scroll on navigation.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <ThemeScript storageKey="df18-admin-theme" nonce={nonce} />
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        <Toaster>{children}</Toaster>
      </body>
    </html>
  )
}
