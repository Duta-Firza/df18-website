import { cn } from '@df18/ui/lib/cn'
import type { TlpLevel } from '@df18/ticketing'
import { ShieldAlert } from 'lucide-react'

/**
 * TLP chip and the queue's incident badge. No runtime import from `@df18/ticketing/incident` (it
 * defines the zod report schema): labels are passed in, so client bundles stay free of zod.
 */

/** FIRST TLP 2.0 colours: coloured text on black; AMBER+STRICT gets an amber border. */
const tlpClass: Record<TlpLevel, string> = {
  clear: 'border-line-strong text-white',
  green: 'border-line-strong text-[#33ff00]',
  amber: 'border-line-strong text-[#ffc000]',
  amber_strict: 'border-[#ffc000] text-[#ffc000]',
  red: 'border-line-strong text-[#ff2b2b]',
}

/** "TLP:AMBER+STRICT" (same as `tlpCode` in @df18/ticketing). */
const code = (tlp: TlpLevel) => `TLP:${tlp === 'amber_strict' ? 'AMBER+STRICT' : tlp.toUpperCase()}`

export function TlpChip({ tlp, title, className }: { tlp: TlpLevel; title?: string; className?: string }) {
  return (
    <span
      title={title}
      className={cn('inline-flex items-center rounded-md border bg-black px-1.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide whitespace-nowrap', tlpClass[tlp], className)}
    >
      {code(tlp)}
    </span>
  )
}

export type IncidentBadgeData = { type: string; tlp: TlpLevel; tlpTitle: string }

/** Queue badge for CSIRT reports: incident type + TLP. */
export function IncidentBadge({ incident }: { incident: IncidentBadgeData }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-md border border-danger/30 px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-fg">
        <ShieldAlert className="size-3 text-danger" aria-hidden />
        <span className="sr-only">Insiden: </span>
        {incident.type}
      </span>
      <TlpChip tlp={incident.tlp} title={incident.tlpTitle} />
    </span>
  )
}
