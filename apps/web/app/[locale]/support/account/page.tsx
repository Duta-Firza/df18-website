import { Button, buttonVariants } from '@df18/ui/components/button'
import { Container } from '@df18/ui/components/layout'
import { BadgeCheck, LogOut, MonitorX, Ticket } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { PasswordForm, ProfileForm } from '@/components/support/account-forms'
import { SupportHeader } from '@/components/support/support-header'
import { Notice, Panel } from '@/components/support/ui'
import { signOutAction, signOutOtherDevicesAction } from '@/lib/actions/support-auth'
import { getCustomer } from '@/lib/customer-auth'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { one, supportCrumbs, supportPageMetadata } from '@/lib/support/page-utils'

export async function generateMetadata(): Promise<Metadata> {
  return supportPageMetadata('account', routes.supportAccount)
}

export default async function AccountPage(props: PageProps<'/[locale]/support/account'>) {
  const sp = await props.searchParams
  const { locale, link } = await getLinker()
  const customer = await getCustomer()
  if (!customer)
    redirect(`${link(routes.supportLogin)}?next=${encodeURIComponent(link(routes.supportAccount))}`)
  const [t, portal] = await Promise.all([
    getTranslations({ locale, namespace: 'support.account' }),
    getTranslations({ locale, namespace: 'support.portal' }),
  ])
  const crumbs = await supportCrumbs({ label: t('title') })
  const notice = one(sp.notice)
  const localeField = <input type="hidden" name="locale" value={locale} />

  return (
    <>
      <SupportHeader
        crumbs={crumbs}
        eyebrow={portal('eyebrow')}
        title={t('title')}
        lead={t('lead', { email: customer.email })}
      >
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`${link(routes.support)}#my-tickets`}
            className={buttonVariants({ size: 'md' })}
          >
            <Ticket aria-hidden />
            {t('tickets')}
          </Link>
          <form action={signOutAction}>
            {localeField}
            <Button type="submit" variant="secondary">
              <LogOut aria-hidden />
              {t('signOut')}
            </Button>
          </form>
        </div>
      </SupportHeader>

      <Container className="grid gap-6 py-12 sm:py-16 lg:grid-cols-2 lg:items-start">
        {notice === 'others' ? (
          <Notice tone="success" className="lg:col-span-2">
            {t('othersSignedOut')}
          </Notice>
        ) : notice === 'error' ? (
          <Notice tone="danger" className="lg:col-span-2">
            {t('error')}
          </Notice>
        ) : null}

        <Panel as="section" aria-labelledby="profile-title" className="flex flex-col gap-5 sm:p-8">
          <div className="flex flex-col gap-1">
            <h2 id="profile-title" className="text-xl font-semibold text-fg">
              {t('profileTitle')}
            </h2>
            <p className="text-sm text-muted">{t('profileLead')}</p>
          </div>
          <div className="flex flex-col gap-1 rounded-xl border border-line bg-surface-2/50 px-4 py-3 text-sm">
            <span className="font-mono text-[11px] tracking-[0.15em] text-subtle uppercase">
              {t('email')}
            </span>
            <span className="flex flex-wrap items-center gap-2 text-fg">
              {customer.email}
              <span className="inline-flex items-center gap-1 text-xs text-success">
                <BadgeCheck className="size-3.5" aria-hidden />
                {t('verified')}
              </span>
            </span>
          </div>
          <ProfileForm
            locale={locale}
            profile={{
              name: customer.name,
              company: customer.company,
              phone: customer.phone,
              locale: customer.locale,
            }}
          />
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel
            as="section"
            aria-labelledby="password-title"
            className="flex flex-col gap-5 sm:p-8"
          >
            <div className="flex flex-col gap-1">
              <h2 id="password-title" className="text-xl font-semibold text-fg">
                {t('passwordTitle')}
              </h2>
              <p className="text-sm text-muted">{t('passwordLead')}</p>
            </div>
            <PasswordForm locale={locale} />
          </Panel>

          <Panel
            as="section"
            aria-labelledby="sessions-title"
            className="flex flex-col gap-4 sm:p-8"
          >
            <div className="flex flex-col gap-1">
              <h2 id="sessions-title" className="text-xl font-semibold text-fg">
                {t('sessionsTitle')}
              </h2>
              <p className="text-sm text-muted">{t('sessionsLead')}</p>
            </div>
            <form action={signOutOtherDevicesAction}>
              {localeField}
              <Button type="submit" variant="secondary" size="sm">
                <MonitorX aria-hidden />
                {t('signOutOthers')}
              </Button>
            </form>
          </Panel>
        </div>
      </Container>
    </>
  )
}
