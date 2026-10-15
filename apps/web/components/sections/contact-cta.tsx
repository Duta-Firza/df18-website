import { t as tr, type Locale } from '@df18/content'
import { home, site } from '@df18/content/fixtures'
import { buttonVariants } from '@df18/ui/components/button'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { Container, Section } from '@df18/ui/components/layout'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { href, routes } from '@/lib/links'

export async function ContactCta({ locale }: { locale: Locale }) {
  const nav = await getTranslations({ locale, namespace: 'nav' })
  const copy = home.contact
  const phone = site.phones[0]
  const email = site.emails[0]
  return (
    <Section id="contact" className="pt-8">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-primary/30 p-8 text-center sm:p-14 lg:p-20">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgb(var(--glow)/0.25),transparent_60%)]"
          />
          <div aria-hidden className="bg-hex-grid absolute inset-0 -z-10 opacity-70 mask-radial" />
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-6">
            <Eyebrow>{tr(copy.eyebrow, locale)}</Eyebrow>
            <h2 className="text-3xl leading-tight font-semibold text-fg sm:text-5xl">
              {tr(copy.title, locale)}
            </h2>
            <p className="text-lg text-muted">{tr(copy.description, locale)}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href={href(locale, routes.contact)} className={buttonVariants({ size: 'lg' })}>
                {nav('contactUs')}
                <ArrowRight aria-hidden />
              </Link>
              {phone ? (
                <a
                  href={phone.href}
                  className={buttonVariants({ variant: 'secondary', size: 'lg' })}
                >
                  <Phone aria-hidden />
                  {phone.value}
                </a>
              ) : null}
            </div>
            {email ? (
              <a
                href={`mailto:${email.value}`}
                className="inline-flex items-center gap-2 font-mono text-sm text-muted hover:text-fg"
              >
                <Mail className="size-4" aria-hidden />
                {email.value}
              </a>
            ) : null}
          </div>
        </div>
      </Container>
    </Section>
  )
}
