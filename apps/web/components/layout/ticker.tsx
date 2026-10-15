import { ArrowUpRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { getSettings } from '@/lib/data'

/** Scrolling threat-intel shortcuts (managed in site settings). Pure CSS; pauses on hover. */
export async function Ticker() {
  const [t, settings] = await Promise.all([getTranslations('ticker'), getSettings()])
  const ticker = settings.ticker ?? []
  if (!ticker.length) return null
  const items = [...ticker, ...ticker]
  return (
    <div className="relative flex items-center border-y border-line bg-surface/70 font-mono text-xs">
      <span className="relative z-10 flex shrink-0 items-center gap-2 border-r border-line bg-surface px-4 py-3 tracking-widest text-primary uppercase">
        <span className="size-1.5 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden />
        {t('label')}
      </span>
      <div className="group flex-1 overflow-hidden mask-fade-x motion-reduce:overflow-x-auto">
        <ul className="flex w-max [--marquee-duration:45s] group-hover:[animation-play-state:paused] motion-safe:animate-marquee">
          {items.map((item, i) => (
            <li key={i} aria-hidden={i >= ticker.length ? true : undefined}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={i >= ticker.length ? -1 : undefined}
                className="flex items-center gap-2 px-6 py-3 whitespace-nowrap text-muted transition-colors hover:text-fg"
              >
                <span className="rounded border border-line px-1.5 py-0.5 text-[10px] text-subtle">
                  {item.source}
                </span>
                {item.label}
                <ArrowUpRight className="size-3 text-subtle" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
