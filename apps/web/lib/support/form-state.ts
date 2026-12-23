import type { ImpactLevel } from '@df18/ticketing'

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

/** Incident report form: on success, what the reporter needs to follow the report. */
export type IncidentFormState = FormState & {
  report?: {
    /** `update`: added to the earlier report with the same tracking ID and email. */
    kind: 'new' | 'update'
    trackingId: string
    email: string
    /** Impact level of this report (for the `incident_reported` analytics event). */
    impact: ImpactLevel
    /** Private link to the report (new reports only — see the action). */
    accessUrl?: string
  }
}
