/** Result of a support portal form action (messages are already localized by the server). */
export type FormState = {
  status: 'idle' | 'success' | 'error'
  /** Message for the whole form (error or success). */
  message?: string
  /** Field name → message shown under that field. */
  fields?: Record<string, string>
  /** The captcha payload was spent; the widget has to be solved again before resubmitting. */
  resetCaptcha?: boolean
}

export const idleState: FormState = { status: 'idle' }
