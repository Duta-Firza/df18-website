import { mongodbAdapter } from '@better-auth/mongo-adapter'
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { admin, haveIBeenPwned, twoFactor } from 'better-auth/plugins'
import { MongoClient, ObjectId } from 'mongodb'
import { mongoTransactionsEnabled } from './mongo-options'
import { ac, roles } from './permissions'

/**
 * Staff authentication for the admin app (admin.df18.co.id). Kept apart from customer accounts
 * (Phase 4): own collections (staff_*), cookie prefix and secret.
 * - No public sign-up; staff are invited (account created + "set password" email).
 * - TOTP 2FA is mandatory — Better Auth can't force it, so the admin app blocks every page until
 *   the user has enrolled (see apps/admin/lib/auth.ts).
 */
export type StaffEmailSender = (input: { kind: 'invite' | 'reset'; to: string; name: string; url: string }) => Promise<void>

const globalForAuth = globalThis as typeof globalThis & { __df18StaffMongo?: MongoClient }

function mongoClient() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  globalForAuth.__df18StaffMongo ??= new MongoClient(uri, { maxPoolSize: 5, appName: 'df18-staff-auth' })
  return globalForAuth.__df18StaffMongo
}

export function createStaffAuth({ sendEmail }: { sendEmail: StaffEmailSender }) {
  const baseURL = process.env.ADMIN_URL ?? 'http://admin.df18.localhost:3001'
  const secret = process.env.STAFF_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error('STAFF_AUTH_SECRET must be set (at least 32 characters)')
  const client = mongoClient()
  const db = client.db(process.env.MONGODB_DB_NAME)
  const trustProxy = Number(process.env.TRUST_PROXY_HOPS ?? 0) > 0

  return betterAuth({
    appName: 'DF18 Admin',
    baseURL,
    basePath: '/api/auth',
    secret,
    trustedOrigins: [baseURL],
    database: mongodbAdapter(db, { client, transaction: mongoTransactionsEnabled() }),
    user: { modelName: 'staff_users' },
    account: { modelName: 'staff_accounts' },
    verification: { modelName: 'staff_verifications' },
    session: {
      modelName: 'staff_sessions',
      expiresIn: 60 * 60 * 12,
      updateAge: 60 * 60,
      // Sensitive operations (password, 2FA, backup codes) re-ask for the password; logins require 2FA.
      freshAge: 0,
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      // Invitations reuse the reset flow, so allow a day to accept.
      resetPasswordTokenExpiresIn: 60 * 60 * 24,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail({ kind: user.emailVerified ? 'reset' : 'invite', to: user.email, name: user.name, url })
      },
      onPasswordReset: async ({ user }) => {
        // Accepting an invitation (setting the first password from the emailed link) proves the address.
        if (!user.emailVerified) {
          const _id = ObjectId.isValid(user.id) ? new ObjectId(user.id) : user.id
          await db.collection('staff_users').updateOne({ _id } as never, { $set: { emailVerified: true } })
        }
      },
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      modelName: 'staff_rate_limits',
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/two-factor/verify-totp': { window: 60, max: 5 },
        '/two-factor/verify-backup-code': { window: 60, max: 5 },
        '/request-password-reset': { window: 300, max: 3 },
      },
    },
    advanced: {
      cookiePrefix: 'df18_staff',
      useSecureCookies: baseURL.startsWith('https://'),
      ipAddress: { ipAddressHeaders: trustProxy ? ['x-forwarded-for'] : ['x-real-ip'] },
    },
    plugins: [
      twoFactor({
        issuer: 'DF18 Admin',
        schema: { twoFactor: { modelName: 'staff_two_factors' } },
      }),
      admin({ ac, roles, defaultRole: 'editor', adminRoles: ['super_admin', 'admin'] }),
      haveIBeenPwned({
        customPasswordCompromisedMessage:
          'Kata sandi ini pernah muncul dalam kebocoran data publik. Gunakan kata sandi lain.',
      }),
      nextCookies(),
    ],
  })
}

export type StaffAuth = ReturnType<typeof createStaffAuth>
