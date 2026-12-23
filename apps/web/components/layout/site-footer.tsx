import { t as tr } from '@df18/content'
import { Logo } from '@df18/ui/components/logo'
import { KeyRound, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { PGP_KEY_EVENT } from '@/lib/analytics'
import { getCertifications, getPillars, getSettings } from '@/lib/data'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'

export async function SiteFooter() {
  const { locale, ctx, link } = await getLinker()
  const [t, nav, settings, pillars, certifications] = await Promise.all([
    getTranslations({ locale, namespace: 'footer' }),
    getTranslations({ locale, namespace: 'nav' }),
    getSettings(),
    getPillars(),
    getCertifications(),
  ])
  const iso = certifications.find((c) => c.kind === 'company')
  const year = new Date().getFullYear()

  const company = [
    { label: nav('about'), path: routes.about },
    { label: nav('insights'), path: routes.insights },
    { label: nav('threatIntel'), path: routes.threatIntel },
    { label: nav('trust'), path: routes.trust },
    { label: nav('support'), path: routes.support },
    { label: nav('contact'), path: routes.contact },
  ]
  const csirt = [
    { label: nav('csirtHome'), path: routes.csirt },
    { label: t('rfc2350'), path: routes.rfc2350 },
    { label: nav('reportIncident'), path: routes.reportIncident },
    { label: nav('threatFeed'), path: routes.threatFeed },
  ]

  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg-deep">
      <div aria-hidden className="bg-hex-grid absolute inset-0 opacity-40 mask-fade-b" />
      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_1.3fr]">
          <div className="flex flex-col gap-5 sm:col-span-2 lg:col-span-1">
            <Logo className="h-12 w-auto self-start" />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {ctx.site === 'csirt' ? t('csirtAbout') : tr(settings.description, locale)}
            </p>
            {iso ? (
              <div className="flex items-center gap-3 rounded-xl border border-line bg-surface/60 p-3">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-plate p-1.5">
                  <Image
                    src={iso.logo}
                    alt={iso.name}
                    width={iso.width}
                    height={iso.height}
                    className="h-full w-auto"
                  />
                </span>
                <p className="text-xs leading-snug text-muted">
                  <ShieldCheck className="mr-1 inline size-3.5 text-success" aria-hidden />
                  {t('certifiedBy')}
                </p>
              </div>
            ) : null}
          </div>

          <FooterColumn title={t('solutions')}>
            {pillars.map((p) => (
              <li key={p.key}>
                <Link href={link(routes.pillar(p.key))} className="hover:text-fg">
                  {tr(p.name, locale)}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title={t('company')}>
            {company.map((item) => (
              <li key={item.path}>
                <Link href={link(item.path)} className="hover:text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title={t('csirt')}>
            {csirt.map((item) => (
              <li key={item.path}>
                <Link href={link(item.path)} className="hover:text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title={t('contact')}>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <a
                href={settings.address.mapsUrl}
                rel="noopener noreferrer"
                target="_blank"
                className="hover:text-fg"
              >
                {settings.address.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </a>
            </li>
            {settings.phones.map((phone) => (
              <li key={phone.value} className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <a href={phone.href} className="hover:text-fg">
                  {phone.value}
                </a>
              </li>
            ))}
            {settings.emails.map((email) => (
              <li key={email.value} className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="block text-xs text-subtle">{tr(email.label, locale)}</span>
                  <a href={`mailto:${email.value}`} className="hover:text-fg">
                    {email.value}
                  </a>
                </span>
              </li>
            ))}
            <li className="flex gap-2.5">
              <KeyRound className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>
                <span className="block text-xs text-subtle">{t('pgpKey')}</span>
                <a
                  href={`${ctx.csirtUrl ?? ctx.webUrl}/pgp-key.asc`}
                  data-analytics={PGP_KEY_EVENT}
                  className="font-mono text-xs break-all hover:text-fg"
                >
                  {settings.csirt.pgpKeyId}
                </a>
              </span>
            </li>
            <li className="text-xs text-subtle">
              {t('officeHours')}: {tr(settings.officeHours, locale)} ·{' '}
              {tr(settings.socHours, locale)}
            </li>
          </FooterColumn>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.companyName}. {t('rights')}
          </p>
          <p className="font-mono tracking-widest uppercase">{tr(settings.tagline, locale)}</p>
          <div className="flex gap-4">
            <Link href={link(routes.privacy)} className="hover:text-fg">
              {t('privacy')}
            </Link>
            <Link href={link(routes.terms)} className="hover:text-fg">
              {t('terms')}
            </Link>
            <a href="/.well-known/security.txt" className="hover:text-fg">
              {t('securityTxt')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-mono text-xs font-medium tracking-[0.2em] text-fg uppercase">{title}</h2>
      <ul className="flex flex-col gap-3 text-sm text-muted">{children}</ul>
    </div>
  )
}
