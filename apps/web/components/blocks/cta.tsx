import { t as tr } from '@df18/content'
import { buttonVariants } from '@df18/ui/components/button'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { Container, Section } from '@df18/ui/components/layout'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ctaEvent } from '@/lib/analytics'
import { getSettings } from '@/lib/data'
import { routes } from '@/lib/links'
import { Actions } from './actions'
import type { BlockProps } from './types'

export async function CtaBlock({ data, locale, link }: BlockProps<'cta'>) {
  const [nav, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'nav' }),
    getSettings(),
  ])
  const phone = settings.phones[0]
  const email = settings.emails[0]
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
            {data.eyebrow ? <Eyebrow>{tr(data.eyebrow, locale)}</Eyebrow> : null}
            <h2 className="text-3xl leading-tight font-semibold text-fg sm:text-5xl">
              {tr(data.title, locale)}
            </h2>
            {data.description ? (
              <p className="text-lg text-muted">{tr(data.description, locale)}</p>
            ) : null}
            {data.actions.length ? (
              <Actions actions={data.actions} locale={locale} link={link} />
            ) : (
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href={link(routes.contact)}
                  className={buttonVariants({ size: 'lg' })}
                  data-analytics={ctaEvent(routes.contact)}
                >
                  {nav('contactUs')}
                  <ArrowRight aria-hidden />
                </Link>
                {data.showContact && phone ? (
                  <a
                    href={phone.href}
                    className={buttonVariants({ variant: 'secondary', size: 'lg' })}
                    data-analytics={ctaEvent(phone.href)}
                  >
                    <Phone aria-hidden />
                    {phone.value}
                  </a>
                ) : null}
              </div>
            )}
            {data.showContact && email ? (
              <a
                href={`mailto:${email.value}`}
                className="inline-flex items-center gap-2 font-mono text-sm text-muted hover:text-fg"
                data-analytics={ctaEvent(`mailto:${email.value}`)}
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
