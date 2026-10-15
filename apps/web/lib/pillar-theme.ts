import type { PillarKey } from '@df18/content'

/**
 * Per-pillar accent classes. Kept as literal strings so Tailwind can see them.
 * Cyber = cyan, Digital Power = amber, Core Banking = indigo.
 */
export const pillarTheme: Record<
  PillarKey,
  {
    text: string
    bg: string
    dot: string
    border: string
    glow: string
    ring: string
    gradient: string
    color: string
  }
> = {
  'cyber-security': {
    text: 'text-cyber',
    bg: 'bg-cyber/10',
    dot: 'bg-cyber',
    border: 'border-cyber/30',
    glow: 'shadow-[0_0_40px_-12px_var(--cyber)]',
    ring: 'ring-cyber/40',
    gradient: 'from-cyber/25',
    color: 'var(--cyber)',
  },
  'digital-power': {
    text: 'text-power',
    bg: 'bg-power/10',
    dot: 'bg-power',
    border: 'border-power/30',
    glow: 'shadow-[0_0_40px_-12px_var(--power)]',
    ring: 'ring-power/40',
    gradient: 'from-power/25',
    color: 'var(--power)',
  },
  'core-banking': {
    text: 'text-banking',
    bg: 'bg-banking/10',
    dot: 'bg-banking',
    border: 'border-banking/30',
    glow: 'shadow-[0_0_40px_-12px_var(--banking)]',
    ring: 'ring-banking/40',
    gradient: 'from-banking/25',
    color: 'var(--banking)',
  },
}
