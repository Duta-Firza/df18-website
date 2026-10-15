import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { getPillars, getSettings } from '@/lib/data'
import { routes } from '@/lib/links'
import { ContactFormClient, type ContactFormLabels } from './contact-form-client'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

export async function ContactFormBlock({ data, locale, link }: BlockProps<'contactForm'>) {
  const [t, b, footer, settings, pillars] = await Promise.all([
    getTranslations({ locale, namespace: 'contact' }),
    getTranslations({ locale, namespace: 'blocks' }),
    getTranslations({ locale, namespace: 'footer' }),
    getSettings(),
    getPillars(),
  ])
  const keys = [
    'name',
    'company',
    'email',
    'phone',
    'interest',
    'message',
    'consent',
    'submit',
    'sending',
    'success',
    'errorGeneric',
    'errorCaptcha',
    'errorRate',
    'errorValidation',
    'required',
    'invalidEmail',
    'tooShort',
    'csirtNote',
    'csirtLink',
  ] as const
  const labels = Object.fromEntries(keys.map((k) => [k, t(k)])) as ContactFormLabels
  labels.privacy = footer('privacy')
  const interests = [
    { value: 'general', label: t('interestGeneral') },
    ...pillars.map((p) => ({ value: p.key, label: tr(p.name, locale) })),
  ]

  const info = [
    {
      icon: MapPin,
      label: b('address'),
      body: (
        <a
          href={settings.address.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-fg"
        >
          {settings.address.lines.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
          <span className="mt-1 block text-xs text-primary">{b('openMap')} ↗</span>
        </a>
      ),
    },
    {
      icon: Phone,
      label: b('phone'),
      body: settings.phones.map((p) => (
        <a key={p.value} href={p.href} className="block hover:text-fg">
          {p.value}
        </a>
      )),
    },
    {
      icon: Mail,
      label: b('email'),
      body: settings.emails.map((e) => (
        <span key={e.value} className="block">
          <span className="block text-xs text-subtle">{tr(e.label, locale)}</span>
          <a href={`mailto:${e.value}`} className="hover:text-fg">
            {e.value}
          </a>
        </span>
      )),
    },
    {
      icon: Clock,
      label: b('officeHours'),
      body: (
        <>
          <span className="block">{tr(settings.officeHours, locale)}</span>
          <span className="block text-xs text-subtle">{tr(settings.socHours, locale)}</span>
        </>
      ),
    },
  ]

  return (
    <Section className="pt-12">
      <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-glow flex flex-col gap-8 rounded-3xl p-6 sm:p-10">
          <BlockHeading data={data} locale={locale} />
          <ContactFormClient
            locale={locale}
            labels={labels}
            interests={interests}
            privacyHref={link(routes.privacy)}
            csirtHref={link(routes.reportIncident)}
          />
        </div>
        <ul className="flex flex-col gap-4">
          {info.map(({ icon: InfoIcon, label, body }) => (
            <li key={label} className="flex gap-4 rounded-2xl border border-line bg-surface/60 p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <InfoIcon className="size-5" aria-hidden />
              </span>
              <div className="flex flex-col gap-1 text-sm text-muted">
                <p className="font-mono text-xs tracking-[0.15em] text-subtle uppercase">{label}</p>
                {body}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
