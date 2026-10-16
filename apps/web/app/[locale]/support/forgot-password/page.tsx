import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ForgotPasswordForm } from '@/components/support/auth-forms'
import { AuthShell } from '@/components/support/support-header'
import { getCustomer } from '@/lib/customer-auth'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { supportPageMetadata } from '@/lib/support/page-utils'

export async function generateMetadata(): Promise<Metadata> {
  return supportPageMetadata('forgot', routes.supportForgot)
}

export default async function ForgotPasswordPage() {
  const { locale, link } = await getLinker()
  if (await getCustomer()) redirect(link(routes.supportAccount))
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: 'support.auth' }),
    getTranslations({ locale, namespace: 'nav' }),
  ])
  return (
    <AuthShell
      back={{ href: link(routes.support), label: nav('support') }}
      title={t('forgotTitle')}
      lead={t('forgotLead')}
      footer={
        <Link
          href={link(routes.supportLogin)}
          className="text-primary underline-offset-4 hover:underline"
        >
          ← {t('backToLogin')}
        </Link>
      }
    >
      <ForgotPasswordForm locale={locale} />
    </AuthShell>
  )
}
