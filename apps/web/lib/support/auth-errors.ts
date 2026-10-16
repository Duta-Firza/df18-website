/**
 * Better Auth throws `APIError`s whose `body.code` names the problem. The portal maps the ones a
 * customer can act on to messages in `support.errors`; everything else is "something went wrong".
 */
export type AuthErrorKey =
  | 'invalidCredentials'
  | 'emailNotVerified'
  | 'passwordCompromised'
  | 'userExists'
  | 'rate'
  | 'invalidPassword'
  | 'invalidToken'
  | 'passwordTooShort'
  | 'invalidEmail'
  | 'generic'

export function authErrorCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null
  const e = error as { body?: { code?: unknown }; statusCode?: unknown; status?: unknown }
  if (e.statusCode === 429 || e.status === 'TOO_MANY_REQUESTS') return 'TOO_MANY_REQUESTS'
  return typeof e.body?.code === 'string' ? e.body.code : null
}

const keys: Record<string, AuthErrorKey> = {
  INVALID_EMAIL_OR_PASSWORD: 'invalidCredentials',
  EMAIL_NOT_VERIFIED: 'emailNotVerified',
  PASSWORD_COMPROMISED: 'passwordCompromised',
  USER_ALREADY_EXISTS: 'userExists',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'userExists',
  TOO_MANY_REQUESTS: 'rate',
  INVALID_PASSWORD: 'invalidPassword',
  INVALID_TOKEN: 'invalidToken',
  TOKEN_EXPIRED: 'invalidToken',
  PASSWORD_TOO_SHORT: 'passwordTooShort',
  INVALID_EMAIL: 'invalidEmail',
}

export function authErrorKey(error: unknown): AuthErrorKey {
  const code = authErrorCode(error)
  return (code && keys[code]) || 'generic'
}
