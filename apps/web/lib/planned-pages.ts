/**
 * Pages linked from the navigation but built in a later phase (rendered as placeholders until then).
 */
export const plannedPages: Record<string, { phase: number; id: string; en: string }> = {
  support: { phase: 4, id: 'Support & Ticketing', en: 'Support & Ticketing' },
}
