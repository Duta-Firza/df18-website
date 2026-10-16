/**
 * Create the first super admin.
 *   pnpm create-super-admin --email you@df18.co.id --name "Your Name"
 * The password is read from SUPER_ADMIN_PASSWORD or prompted (hidden). 2FA enrolment is forced on
 * first sign-in.
 */
import { createInterface } from 'node:readline'
import { parseArgs } from 'node:util'
import { hashPassword } from 'better-auth/crypto'
import { createStaffAuth } from '../staff'

const { values } = parseArgs({ options: { email: { type: 'string' }, name: { type: 'string' } } })
if (!values.email || !values.name) {
  console.error('Usage: pnpm create-super-admin --email <email> --name "<name>"')
  process.exit(1)
}

async function promptHidden(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
  const write = (rl as unknown as { _writeToOutput: (s: string) => void })
  let prompted = false
  write._writeToOutput = (s: string) => {
    if (!prompted) {
      process.stdout.write(s)
      prompted = true
    }
  }
  return new Promise((resolve) =>
    rl.question(question, (answer) => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer)
    }),
  )
}

const password = process.env.SUPER_ADMIN_PASSWORD ?? (await promptHidden('Password (min. 12 karakter): '))
if (password.length < 12) {
  console.error('Password minimal 12 karakter.')
  process.exit(1)
}

const auth = createStaffAuth({ sendEmail: async () => undefined })
const ctx = await auth.$context
const email = values.email.toLowerCase()
if (await ctx.internalAdapter.findUserByEmail(email)) {
  console.error(`User ${email} sudah ada.`)
  process.exit(1)
}
// Hash first (outside a request context) so a failure can't leave a half-created user.
const hash = await hashPassword(password)
const user = await ctx.internalAdapter.createUser(
  { email, name: values.name, emailVerified: true, role: 'super_admin' },
  { method: 'admin' },
)
await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: 'credential', accountId: user.id, password: hash })
console.log(`Super admin dibuat: ${email}. Masuk ke admin lalu aktifkan 2FA.`)
process.exit(0)
