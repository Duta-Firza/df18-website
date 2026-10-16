import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { LoginForm } from '@/components/support/auth-forms'
import { AuthShell } from '@/components/support/support-header'
import { Notice } from '@/components/support/ui'
import { getCustomer } from '@/lib/customer-auth'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { one, supportPageMetadata } from '@/lib/support/page-utils'

export async function generateMetadata(): Promise<Metadata> {
  return supportPageMetadata('login', routes.supportLogin)
}

export default async function LoginPage(props: PageProps<'/[locale]/support/login'>) {
  const sp = await props.searchParams
  const { locale, link } = await getLinker()
  if (await getCustomer()) redirect(link(routes.support))
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: 'support.auth' }),
    getTranslations({ locale, namespace: 'nav' }),
  ])
  return (
    <AuthShell
      back={{ href: link(routes.support), label: nav('support') }}
      title={t('loginTitle')}
      lead={t('loginLead')}
      notice={one(sp.reset) === '1' ? <Notice tone="success">{t('resetDone')}</Notice> : null}
      footer={
        <>
          {t('noAccount')}{' '}
          <Link
            href={link(routes.supportRegister)}
            className="text-primary underline-offset-4 hover:underline"
          >
            {t('createOne')}
          </Link>
        </>
      }
    >
      <LoginForm locale={locale} next={one(sp.next)} forgotHref={link(routes.supportForgot)} />
    </AuthShell>
  )
}
