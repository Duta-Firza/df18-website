import { buttonVariants } from '@df18/ui/components/button'
import { Container } from '@df18/ui/components/layout'
import { SearchX } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'

/** Same answer for a ticket that doesn't exist and one this browser may not open. */
export default async function TicketNotFound() {
  const { locale, link } = await getLinker()
  const t = await getTranslations({ locale, namespace: 'support.ticket' })
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="bg-hex-grid absolute inset-0 -z-10 opacity-60 mask-radial" />
      <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <span className="clip-hex flex size-16 items-center justify-center bg-primary/10 text-primary">
          <SearchX className="size-7" aria-hidden />
        </span>
        <h1 className="text-3xl font-semibold text-fg sm:text-4xl">{t('notFoundTitle')}</h1>
        <p className="max-w-xl leading-relaxed text-muted">{t('notFoundBody')}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={link(routes.supportTrack)} className={buttonVariants()}>
            {t('notFoundTrack')}
          </Link>
          <Link
            href={link(routes.supportLogin)}
            className={buttonVariants({ variant: 'secondary' })}
          >
            {t('notFoundSignIn')}
          </Link>
        </div>
        <Link href={link(routes.support)} className="text-sm text-muted hover:text-fg">
          ← {t('backToSupport')}
        </Link>
      </Container>
    </section>
  )
}
