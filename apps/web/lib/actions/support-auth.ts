'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { z } from 'zod'
import { getCustomer, getCustomerAuth } from '@/lib/customer-auth'
import { href, routes } from '@/lib/links'
import {
  captchaPassed,
  clientIp,
  errorsT,
  field,
  formLocale,
  invalid,
  optional,
  safeNext,
  withinLimits,
} from '@/lib/support/action-utils'
import { authErrorKey } from '@/lib/support/auth-errors'
import type { FormState } from '@/lib/support/form-state'

/**
 * Support portal account actions. They call Better Auth's server API directly (the `nextCookies`
 * plugin writes the session cookie), so every form works as a plain HTML form post. Captcha and rate
 * limits sit in front because direct API calls bypass Better Auth's own request rate limiter.
 */

const email = z.email('invalidEmail').trim().toLowerCase().max(254, 'tooLong')
const password = z.string().min(10, 'passwordTooShort').max(128, 'tooLong')
const name = z.string().trim().min(2, 'tooShort').max(120, 'tooLong')
const company = z.string().trim().max(160, 'tooLong').optional()
const phone = z.string().trim().max(40, 'tooLong').optional()

/** Verification links land on the portal home, which shows a "verified" notice. */
const verifiedUrl = (locale: 'id' | 'en') => href(locale, `${routes.support}?verified=1`)

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const parsed = z
    .object({ email, password: z.string().min(1, 'required').max(128, 'tooLong') })
    .safeParse({ email: field(form, 'email'), password: form.get('password') ?? '' })
  if (!parsed.success) return invalid(parsed.error, t, form)
  const data = parsed.data

  const ip = await clientIp()
  if (
    !(await withinLimits([
      [`login:ip:${ip}`, 20, 900],
      [`login:email:${data.email}`, 10, 900],
    ]))
  )
    return { status: 'error', message: t('rate') }

  try {
    await getCustomerAuth().api.signInEmail({
      body: { email: data.email, password: data.password, callbackURL: verifiedUrl(locale) },
      headers: await headers(),
    })
  } catch (error) {
    const key = authErrorKey(error)
    if (key === 'generic') console.error('[support-auth] sign-in failed', error)
    return { status: 'error', message: t(key === 'invalidPassword' ? 'invalidCredentials' : key) }
  }
  redirect(safeNext(form.get('next'), locale))
}

export async function registerAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  // Honeypot: people never fill the hidden field.
  if (field(form, 'website')) return { status: 'error', message: t('captcha') }
  const parsed = z
    .object({ name, email, password, company, phone, consent: z.literal('on', 'required') })
    .safeParse({
      name: field(form, 'name'),
      email: field(form, 'email'),
      password: form.get('password') ?? '',
      company: optional(form, 'company'),
      phone: optional(form, 'phone'),
      consent: form.get('consent') ?? undefined,
    })
  if (!parsed.success) return invalid(parsed.error, t, form)
  const data = parsed.data

  const ip = await clientIp()
  if (
    !(await withinLimits([
      [`register:ip:${ip}`, 5, 3600],
      [`register:email:${data.email}`, 3, 3600],
    ]))
  )
    return { status: 'error', message: t('rate') }
  if (!(await captchaPassed(form)))
    return { status: 'error', message: t('captcha'), resetCaptcha: true }

  try {
    // An address that already has an account gets the same answer (no account enumeration).
    await getCustomerAuth().api.signUpEmail({
      body: {
        name: data.name,
        email: data.email,
        password: data.password,
        company: data.company ?? '',
        phone: data.phone ?? '',
        locale,
        callbackURL: verifiedUrl(locale),
      },
      headers: await headers(),
    })
  } catch (error) {
    const key = authErrorKey(error)
    if (key === 'generic') console.error('[support-auth] sign-up failed', error)
    const fieldKey =
      key === 'passwordCompromised' || key === 'passwordTooShort'
        ? 'password'
        : key === 'invalidEmail' || key === 'userExists'
          ? 'email'
          : null
    return {
      status: 'error',
      message: t(key),
      fields: fieldKey ? { [fieldKey]: t(key) } : undefined,
      resetCaptcha: true,
    }
  }
  const s = await getTranslations({ locale, namespace: 'support.auth' })
  return { status: 'success', message: s('registered', { email: data.email }) }
}

export async function forgotPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const parsed = z.object({ email }).safeParse({ email: field(form, 'email') })
  if (!parsed.success) return invalid(parsed.error, t, form)
  const address = parsed.data.email

  const ip = await clientIp()
  if (
    !(await withinLimits([
      [`forgot:ip:${ip}`, 5, 3600],
      [`forgot:email:${address}`, 3, 3600],
    ]))
  )
    return { status: 'error', message: t('rate') }

  try {
    await getCustomerAuth().api.requestPasswordReset({
      body: { email: address, redirectTo: href(locale, routes.supportReset) },
      headers: await headers(),
    })
  } catch (error) {
    console.error('[support-auth] password reset request failed', error)
    return { status: 'error', message: t('generic') }
  }
  const s = await getTranslations({ locale, namespace: 'support.auth' })
  return { status: 'success', message: s('forgotSent', { email: address }) }
}

export async function resetPasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const parsed = z
    .object({ token: z.string().min(1, 'required').max(200), password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: 'passwordMismatch', path: ['confirm'] })
    .safeParse({
      token: field(form, 'token'),
      password: form.get('password') ?? '',
      confirm: form.get('confirm') ?? '',
    })
  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === 'token'))
      return { status: 'error', message: t('invalidToken') }
    return invalid(parsed.error, t, form)
  }

  const ip = await clientIp()
  if (!(await withinLimits([[`reset:ip:${ip}`, 10, 3600]])))
    return { status: 'error', message: t('rate') }

  try {
    await getCustomerAuth().api.resetPassword({
      body: { newPassword: parsed.data.password, token: parsed.data.token },
      headers: await headers(),
    })
  } catch (error) {
    const key = authErrorKey(error)
    if (key === 'generic') console.error('[support-auth] password reset failed', error)
    return {
      status: 'error',
      message: t(key),
      fields: key === 'passwordCompromised' ? { password: t(key) } : undefined,
    }
  }
  redirect(`${href(locale, routes.supportLogin)}?reset=1`)
}

export async function updateProfileAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const customer = await getCustomer()
  if (!customer) redirect(href(locale, routes.supportLogin))
  const parsed = z.object({ name, company, phone, language: z.enum(['id', 'en']) }).safeParse({
    name: field(form, 'name'),
    company: optional(form, 'company'),
    phone: optional(form, 'phone'),
    language: field(form, 'language') || locale,
  })
  if (!parsed.success) return invalid(parsed.error, t, form)
  try {
    await getCustomerAuth().api.updateUser({
      body: {
        name: parsed.data.name,
        company: parsed.data.company ?? '',
        phone: parsed.data.phone ?? '',
        locale: parsed.data.language,
      },
      headers: await headers(),
    })
  } catch (error) {
    console.error('[support-auth] profile update failed', error)
    return { status: 'error', message: t('generic') }
  }
  const s = await getTranslations({ locale, namespace: 'support.account' })
  return { status: 'success', message: s('saved') }
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const customer = await getCustomer()
  if (!customer) redirect(href(locale, routes.supportLogin))
  const parsed = z
    .object({ current: z.string().min(1, 'required').max(128), password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: 'passwordMismatch', path: ['confirm'] })
    .safeParse({
      current: form.get('current') ?? '',
      password: form.get('password') ?? '',
      confirm: form.get('confirm') ?? '',
    })
  if (!parsed.success) return invalid(parsed.error, t, form)
  if (!(await withinLimits([[`password:${customer.id}`, 5, 3600]])))
    return { status: 'error', message: t('rate') }

  try {
    await getCustomerAuth().api.changePassword({
      body: {
        currentPassword: parsed.data.current,
        newPassword: parsed.data.password,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    })
  } catch (error) {
    const key = authErrorKey(error)
    if (key === 'generic') console.error('[support-auth] password change failed', error)
    const fieldKey =
      key === 'invalidPassword' ? 'current' : key === 'passwordCompromised' ? 'password' : null
    return {
      status: 'error',
      message: t(key),
      fields: fieldKey ? { [fieldKey]: t(key) } : undefined,
    }
  }
  const s = await getTranslations({ locale, namespace: 'support.account' })
  return { status: 'success', message: s('passwordChanged') }
}

export async function signOutAction(form: FormData) {
  const locale = formLocale(form)
  try {
    await getCustomerAuth().api.signOut({ headers: await headers() })
  } catch (error) {
    console.error('[support-auth] sign-out failed', error)
  }
  redirect(`${href(locale, routes.support)}?signedout=1`)
}

export async function signOutOtherDevicesAction(form: FormData) {
  const locale = formLocale(form)
  if (!(await getCustomer())) redirect(href(locale, routes.supportLogin))
  let notice = 'others'
  try {
    await getCustomerAuth().api.revokeOtherSessions({ headers: await headers() })
  } catch (error) {
    console.error('[support-auth] revoking other sessions failed', error)
    notice = 'error'
  }
  redirect(`${href(locale, routes.supportAccount)}?notice=${notice}`)
}
