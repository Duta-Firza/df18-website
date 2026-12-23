import { mongodbAdapter } from '@better-auth/mongo-adapter'
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { haveIBeenPwned } from 'better-auth/plugins'
import { MongoClient } from 'mongodb'
import { mongoTransactionsEnabled } from './mongo-options'

/**
 * Customer accounts for the support portal (df18.co.id/support). Entirely separate from staff:
 * own collections (customer_*), cookie prefix, secret and rate limits. Anyone can register; the
 * email address must be verified before signing in, and a verified address sees every ticket
 * requested with it (including ones submitted earlier as a guest).
 */
export type CustomerEmailSender = (input: {
  kind: 'verify' | 'reset'
  to: string
  name: string
  url: string
  locale: 'id' | 'en'
}) => Promise<void>

const globalForAuth = globalThis as typeof globalThis & { __df18CustomerMongo?: MongoClient }

function mongoClient() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  globalForAuth.__df18CustomerMongo ??= new MongoClient(uri, { maxPoolSize: 5, appName: 'df18-customer-auth' })
  return globalForAuth.__df18CustomerMongo
}

/** Shared by the auth instance and the ticket access links (`@df18/ticketing`). */
export function customerAuthSecret(): string {
  const secret = process.env.CUSTOMER_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error('CUSTOMER_AUTH_SECRET must be set (at least 32 characters)')
  return secret
}

const localeOf = (user: unknown): 'id' | 'en' => ((user as { locale?: string }).locale === 'en' ? 'en' : 'id')

export function createCustomerAuth({ sendEmail }: { sendEmail: CustomerEmailSender }) {
  const baseURL = (process.env.WEB_URL ?? 'http://df18.localhost:3000').replace(/\/+$/, '')
  const secret = customerAuthSecret()
  const client = mongoClient()
  const db = client.db(process.env.MONGODB_DB_NAME)
  const trustProxy = Number(process.env.TRUST_PROXY_HOPS ?? 0) > 0

  return betterAuth({
    appName: 'DF18 Support',
    baseURL,
    basePath: '/api/auth',
    secret,
    trustedOrigins: [baseURL],
    database: mongodbAdapter(db, { client, transaction: mongoTransactionsEnabled() }),
    user: {
      modelName: 'customer_users',
      additionalFields: {
        company: { type: 'string', required: false, input: true },
        phone: { type: 'string', required: false, input: true },
        locale: { type: 'string', required: false, defaultValue: 'id', input: true },
      },
    },
    account: { modelName: 'customer_accounts' },
    verification: { modelName: 'customer_verifications' },
    session: {
      modelName: 'customer_sessions',
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail({ kind: 'reset', to: user.email, name: user.name, url, locale: localeOf(user) })
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      // Signing in with an unverified address re-sends the link instead of failing silently.
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60 * 24,
      sendVerificationEmail: async ({ user, url }) => {
        await sendEmail({ kind: 'verify', to: user.email, name: user.name, url, locale: localeOf(user) })
      },
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      modelName: 'customer_rate_limits',
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/sign-up/email': { window: 600, max: 3 },
        '/request-password-reset': { window: 300, max: 3 },
        '/send-verification-email': { window: 300, max: 3 },
      },
    },
    advanced: {
      cookiePrefix: 'df18_cust',
      useSecureCookies: baseURL.startsWith('https://'),
      ipAddress: { ipAddressHeaders: trustProxy ? ['x-forwarded-for'] : ['x-real-ip'] },
    },
    plugins: [
      haveIBeenPwned({
        customPasswordCompromisedMessage:
          'Kata sandi ini pernah muncul dalam kebocoran data publik. / This password has appeared in a public data breach.',
      }),
      nextCookies(),
    ],
  })
}

export type CustomerAuth = ReturnType<typeof createCustomerAuth>
