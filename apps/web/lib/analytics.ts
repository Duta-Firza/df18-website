/**
 * Custom events of the first-party beacon (public/js/m.js). Names and properties are fixed here and
 * never carry personal data: no emails, names, ticket IDs or free text, only short category values.
 * Click events use a `data-analytics` attribute instead (see `ctaEvent`).
 */
export type AnalyticsEvents = {
  /** Contact form sent; `interest` is the selected option value (e.g. `cyber-security`). */
  contact_submitted: { interest: string }
  /** Support ticket opened in the portal. */
  ticket_submitted: { category: string; signed_in: 'yes' | 'no' }
  /** CSIRT incident report (a new report, or an update to an earlier one). */
  incident_reported: { kind: 'new' | 'update'; impact: string }
  /** Customer account verified (the end of registration). */
  account_registered: undefined
  /** Satisfaction rating 1–5. */
  csat_submitted: { rating: number }
  /** "Track my ticket" form sent. */
  ticket_track_requested: undefined
}
export type AnalyticsEventName = keyof AnalyticsEvents
export type AnalyticsProps<K extends AnalyticsEventName> = AnalyticsEvents[K]

type Props = Record<string, string | number | boolean>

declare global {
  interface Window {
    /** Set by m.js (absent for bots, automated browsers and in draft mode). */
    df18a?: (name: string, props?: Props) => void
    /** Calls made before m.js loaded; it replays them once it runs. */
    df18aq?: [string, Props | undefined][]
  }
}

/** Send a custom event; never throws, and does nothing on the server. */
export function track<K extends AnalyticsEventName>(
  name: K,
  ...[props]: AnalyticsEvents[K] extends undefined ? [] : [AnalyticsEvents[K]]
) {
  if (typeof window === 'undefined') return
  try {
    if (window.df18a) window.df18a(name, props as Props | undefined)
    else (window.df18aq ??= []).push([name, props as Props | undefined])
  } catch {
    // Analytics must never break the page.
  }
}

/** `data-analytics` of PGP key links. */
export const PGP_KEY_EVENT = 'pgp_key_download'

/**
 * `data-analytics` name of a call-to-action link, from its (canonical) href: `/contact` →
 * `cta_contact`, `/csirt/report-incident` → `cta_report_incident`, `/solutions/…` →
 * `cta_solutions`, `#incident-form` → `cta_incident_form`, `mailto:` → `cta_email`, `tel:` →
 * `cta_phone`, other sites → `cta_external`, the public key → `pgp_key_download`. Used for
 * CMS-managed buttons too.
 */
export function ctaEvent(href: string): string {
  if (/^mailto:/i.test(href)) return 'cta_email'
  if (/^tel:/i.test(href)) return 'cta_phone'
  const [path = '', hash = ''] = href.split('?')[0]!.split('#')
  if (/\/pgp-key\.asc$/i.test(path)) return PGP_KEY_EVENT
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return 'cta_external'
  const segments = path.split('/').filter(Boolean)
  const name = segments[0] === 'solutions' ? 'solutions' : (segments.at(-1) ?? (hash || 'home'))
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return `cta_${slug || 'link'}`.slice(0, 48)
}
