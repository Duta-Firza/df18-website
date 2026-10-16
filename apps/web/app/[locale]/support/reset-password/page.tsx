import { buttonVariants } from '@df18/ui/components/button'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ResetPasswordForm } from '@/components/support/auth-forms'
import { AuthShell } from '@/components/support/support-header'
import { Notice } from '@/components/support/ui'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { one, supportPageMetadata } from '@/lib/support/page-utils'

export async function generateMetadata(): Promise<Metadata> {
  return supportPageMetadata('reset', routes.supportReset)
}

/** Better Auth's emailed link lands here with `?token=…` (or `?error=INVALID_TOKEN`). */
export default async function ResetPasswordPage(
  props: PageProps<'/[locale]/support/reset-password'>,
) {
  const sp = await props.searchParams
  const { locale, link } = await getLinker()
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: 'support.auth' }),
    getTranslations({ locale, namespace: 'nav' }),
  ])
  const token = one(sp.token)
  const valid = Boolean(token) && !one(sp.error) && token!.length <= 200
  return (
    <AuthShell
      back={{ href: link(routes.support), label: nav('support') }}
      title={t('resetTitle')}
      lead={valid ? t('resetLead') : undefined}
      footer={
        <Link
          href={link(routes.supportLogin)}
          className="text-primary underline-offset-4 hover:underline"
        >
          ← {t('backToLogin')}
        </Link>
      }
    >
      {valid ? (
        <ResetPasswordForm locale={locale} token={token!} />
      ) : (
        <div className="flex flex-col gap-5">
          <Notice tone="danger">{t('resetInvalid')}</Notice>
          <Link
            href={link(routes.supportForgot)}
            className={buttonVariants({ className: 'self-start' })}
          >
            {t('requestNew')}
          </Link>
        </div>
      )}
    </AuthShell>
  )
}
