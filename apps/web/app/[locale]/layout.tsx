import '../globals.css'
import { locales } from '@df18/content'
import { ThemeScript } from '@df18/ui/components/theme-script'
import type { Metadata, Viewport } from 'next'
import { draftMode, headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { SiteFooter } from '@/components/layout/site-footer'
import { PreviewBanner } from '@/components/layout/preview-banner'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteProvider } from '@/components/site-provider'
import { ALLOW_INDEXING } from '@/lib/env'
import { display, mono, sans } from '@/lib/fonts'
import { getSiteContext } from '@/lib/server-context'
import { isLocale } from '@/i18n/request'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata(props: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await props.params
  const [t, ctx] = await Promise.all([
    getTranslations({ locale, namespace: 'meta' }),
    getSiteContext(),
  ])
  const isCsirt = ctx.site === 'csirt'
  return {
    metadataBase: new URL(isCsirt && ctx.csirtUrl ? ctx.csirtUrl : ctx.webUrl),
    title: isCsirt
      ? { default: 'DF18-CSIRT', template: '%s — DF18-CSIRT' }
      : { default: t('title'), template: '%s — DF18' },
    description: t('description'),
    applicationName: 'DF18',
    openGraph: {
      type: 'website',
      siteName: isCsirt ? 'DF18-CSIRT' : 'DF18 — PT Duta Firza Mulia',
      locale: locale === 'id' ? 'id_ID' : 'en_US',
    },
    robots: ALLOW_INDEXING ? { index: true, follow: true } : { index: false, follow: false },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#060b15' },
    { media: '(prefers-color-scheme: light)', color: '#f3f6fa' },
  ],
}


export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [requestHeaders, ctx, t, draft] = await Promise.all([
    headers(),
    getSiteContext(),
    getTranslations({ locale, namespace: 'common' }),
    draftMode(),
  ])
  const nonce = requestHeaders.get('x-nonce') ?? undefined
  // Both public hosts: the beacon doesn't count links between them as outbound.
  const analyticsHosts = [ctx.webUrl, ctx.csirtUrl]
    .flatMap((url) => (url ? [new URL(url).host] : []))
    .join(' ')

  return (
    <html
      lang={locale}
      data-theme="dark"
      // Lets Next.js switch off CSS smooth scrolling while it restores scroll on navigation.
      data-scroll-behavior="smooth"
      data-site={ctx.site}
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <ThemeScript storageKey="df18-theme" nonce={nonce} />
        {/* First-party, cookie-less analytics (public/js/m.js); editors previewing drafts are not counted. */}
        {draft.isEnabled ? null : (
          <script async src="/js/m.js" data-hosts={analyticsHosts} nonce={nonce} />
        )}
      </head>
      <body className="min-h-dvh overflow-x-clip">
        <a
          href="#main"
          className="sr-only z-[100] rounded-lg bg-primary px-4 py-2 text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider>
          <SiteProvider value={ctx}>
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
            {draft.isEnabled ? <PreviewBanner locale={locale} /> : null}
          </SiteProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
