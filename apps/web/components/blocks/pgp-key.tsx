import { Container, Section } from '@df18/ui/components/layout'
import { Download, KeyRound } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { PGP_KEY_EVENT } from '@/lib/analytics'
import { getSettings } from '@/lib/data'
import { CopyButton } from './copy-button'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

export async function PgpKeyBlock({ data, locale, ctx }: BlockProps<'pgpKey'>) {
  const [t, common, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'blocks' }),
    getTranslations({ locale, namespace: 'common' }),
    getSettings(),
  ])
  const keyUrl = `${ctx.csirtUrl ?? ctx.webUrl}/pgp-key.asc`
  return (
    <Section className="py-14 sm:py-20">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div className="flex flex-col gap-6">
          <BlockHeading data={data} locale={locale} />
          <dl className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 font-mono text-xs">
            <div>
              <dt className="tracking-[0.15em] text-subtle uppercase">{t('pgpKeyId')}</dt>
              <dd className="mt-1 text-sm text-fg">{settings.csirt.pgpKeyId}</dd>
            </div>
            <div>
              <dt className="tracking-[0.15em] text-subtle uppercase">{t('pgpFingerprint')}</dt>
              <dd className="mt-1 text-sm break-words text-fg">{settings.csirt.pgpFingerprint}</dd>
            </div>
            <div>
              <dt className="tracking-[0.15em] text-subtle uppercase">UID</dt>
              <dd className="mt-1 text-sm text-fg">{settings.csirt.email}</dd>
            </div>
          </dl>
          <a
            href={keyUrl}
            download
            data-analytics={PGP_KEY_EVENT}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <Download className="size-4" aria-hidden />
            {t('pgpDownload')}
          </a>
        </div>
        <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
            <span className="flex items-center gap-2 font-mono text-xs text-subtle">
              <KeyRound className="size-3.5" aria-hidden />
              df18-csirt.asc
            </span>
            <CopyButton
              text={settings.csirt.pgpPublicKey}
              label={common('copy')}
              copiedLabel={common('copied')}
            />
          </div>
          <pre className="max-h-96 overflow-auto p-4 font-mono text-xs leading-relaxed text-muted">
            {settings.csirt.pgpPublicKey}
          </pre>
        </div>
      </Container>
    </Section>
  )
}
