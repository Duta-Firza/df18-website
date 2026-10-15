import { t as tr, type Locale } from '@df18/content'
import { certifications, home, partners } from '@df18/content/fixtures'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

export async function TrustSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home' })
  const copy = home.trust
  const company = certifications.filter((c) => c.kind !== 'staff')
  const staff = certifications.filter((c) => c.kind === 'staff')
  return (
    <Section>
      <Container className="flex flex-col gap-14">
        <SectionHeading
          align="center"
          eyebrow={tr(copy.eyebrow, locale)}
          title={tr(copy.title, locale)}
          description={tr(copy.description, locale)}
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <BadgeGroup title={t('companyCerts')} items={company} locale={locale} />
          <BadgeGroup title={t('staffCerts')} items={staff} locale={locale} />
        </div>
        <div className="flex flex-col gap-5">
          <p className="text-center font-mono text-xs tracking-[0.2em] text-subtle uppercase">
            {t('partners')}
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {partners.map((partner) => (
              <li
                key={partner.name}
                className="flex h-24 items-center justify-center rounded-2xl border border-line bg-plate px-6 grayscale-[35%] transition hover:grayscale-0"
              >
                <Image
                  src={partner.logo}
                  alt={partner.name}
                  width={partner.width}
                  height={partner.height}
                  sizes="180px"
                  className="max-h-12 w-auto object-contain"
                />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  )
}

function BadgeGroup({
  title,
  items,
  locale,
}: {
  title: string
  items: typeof certifications
  locale: Locale
}) {
  return (
    <div className="card-glow flex flex-col gap-5 rounded-3xl p-6">
      <p className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">{title}</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        {items.map((cert) => (
          <li key={cert.name} className="flex flex-col items-center gap-2 text-center">
            <span className="flex h-24 w-full items-center justify-center rounded-xl bg-plate p-3">
              <Image
                src={cert.logo}
                alt={cert.name}
                width={cert.width}
                height={cert.height}
                sizes="140px"
                className="max-h-full w-auto object-contain"
              />
            </span>
            <span className="text-[11px] leading-snug text-muted">{cert.name}</span>
            <span className="sr-only">{tr(cert.description, locale)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
