import type { Locale } from '@df18/content'
import { buttonVariants } from '@df18/ui/components/button'
import { Container } from '@df18/ui/components/layout'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { href } from '@/lib/links'

export async function NotFoundView({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'notFound' })
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="bg-hex-grid absolute inset-0 -z-10 opacity-60 mask-radial" />
      <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <p className="text-gradient font-mono text-7xl font-semibold sm:text-8xl">404</p>
        <h1 className="text-3xl font-semibold text-fg">{t('title')}</h1>
        <p className="max-w-md text-muted">{t('description')}</p>
        <Link href={href(locale, '/')} className={buttonVariants()}>
          {t('home')}
        </Link>
      </Container>
    </section>
  )
}
