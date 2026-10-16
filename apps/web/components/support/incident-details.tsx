import type { Locale } from '@df18/content'
import {
  impactLabels,
  incidentTypeText,
  ongoingLabels,
  reportTypeLabels,
  tlpLabels,
  type IncidentDetails,
} from '@df18/ticketing'
import { cn } from '@df18/ui/lib/cn'
import { ShieldAlert } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'
import { formatWallTime } from '@/lib/support/format'
import { impactTone, TlpChip } from './ui'

/** Text after "TLP:AMBER — " / "Low — " in the shared label maps. */
const detail = (label: string) => label.split(' — ').slice(1).join(' — ')
const headline = (label: string) => label.split(' — ')[0]!

/**
 * The CSIRT report as submitted (customer ticket page). Free text is shown as plain text and never
 * linkified: affected assets are often indicators (malicious domains/URLs) nobody should click.
 */
export async function IncidentPanel({
  incident,
  organization,
  locale,
}: {
  incident: IncidentDetails
  organization?: string
  locale: Locale
}) {
  const t = await getTranslations({ locale, namespace: 'incident.details' })
  const impact = impactLabels[incident.impact][locale]
  const tlp = tlpLabels[incident.tlp][locale]

  const facts: [string, ReactNode][] = [
    [t('reportType'), reportTypeLabels[incident.reportType][locale]],
    [t('incidentType'), incidentTypeText(incident, locale)],
    [t('occurred'), formatWallTime(incident.occurredLocal, incident.timezone, locale)],
    ...(incident.detectedLocal
      ? [
          [t('detected'), formatWallTime(incident.detectedLocal, incident.timezone, locale)] as [
            string,
            ReactNode,
          ],
        ]
      : []),
    [t('ongoing'), ongoingLabels[incident.ongoing][locale]],
    [
      t('impact'),
      <span key="impact" className="inline-flex items-center gap-2">
        <span
          className={cn('size-2 shrink-0 rounded-full', impactTone[incident.impact])}
          aria-hidden
        />
        {headline(impact)}
        <span className="text-subtle">· {detail(impact)}</span>
      </span>,
    ],
    [
      t('tlp'),
      <span key="tlp" className="inline-flex flex-wrap items-center gap-2">
        <TlpChip tlp={incident.tlp} />
        <span className="text-muted">{detail(tlp)}</span>
      </span>,
    ],
    [t('organization'), [organization ?? '—', incident.position].filter(Boolean).join(' · ')],
    ...(incident.relatedTrackingId
      ? [
          [
            t('relatedReport'),
            <span key="rel" className="font-mono">
              {incident.relatedTrackingId}
            </span>,
          ] as [string, ReactNode],
        ]
      : []),
  ]
  const texts: [string, string | undefined, boolean][] = [
    [t('impactDescription'), incident.impactDescription, false],
    [t('affectedAssets'), incident.affectedAssets, true],
    [t('actionsTaken'), incident.actionsTaken, false],
  ]
  const term = 'font-mono text-[11px] tracking-[0.15em] text-subtle uppercase'

  return (
    <section
      aria-labelledby="incident-title"
      className="flex flex-col gap-5 rounded-2xl border border-line bg-surface/70 p-5 sm:p-6"
    >
      <h2 id="incident-title" className="flex items-center gap-2 text-xl font-semibold text-fg">
        <ShieldAlert className="size-5 text-danger" aria-hidden />
        {t('title')}
      </h2>
      <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className={term}>{label}</dt>
            <dd className="break-words text-fg">{value}</dd>
          </div>
        ))}
        {texts
          .filter(([, value]) => value)
          .map(([label, value, code]) => (
            <div key={label} className="flex min-w-0 flex-col gap-1 sm:col-span-2">
              <dt className={term}>{label}</dt>
              <dd
                className={cn(
                  'rounded-lg border border-line bg-surface-2/50 px-3 py-2 break-words whitespace-pre-wrap text-fg',
                  code ? 'font-mono text-xs leading-relaxed' : 'leading-relaxed',
                )}
              >
                {value}
              </dd>
            </div>
          ))}
      </dl>
    </section>
  )
}
