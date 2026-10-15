import type { IconName, PillarKey } from '@df18/content'
import { LOGO_CENTER, shapes } from '@df18/ui/brand/logo-geometry'
import { logoColorVars, LogoShapes } from '@df18/ui/components/logo'
import { cn } from '@df18/ui/lib/cn'
import { Icon } from '@/components/icon'
import { pillarTheme } from '@/lib/pillar-theme'

type Node = { key: PillarKey; icon: IconName; label: string; meta: string }

/** Where the full logo sits in the 600×600 composition. */
const CENTER = { x: 300, y: 285 }
const SCALE = 0.62
const logoTransform = `translate(${CENTER.x} ${CENTER.y}) scale(${SCALE}) translate(${-LOGO_CENTER.x} ${-LOGO_CENTER.y})`

/**
 * Pillar chip anchors, placed around the logo so they never cover the D, the prism or the "18":
 * top-left, top-right and below the bottom slab.
 */
const anchors = [
  { x: 100, y: 78 },
  { x: 500, y: 78 },
  { x: 300, y: 572 },
] as const

/**
 * Hero illustration: the complete DF18 logo floating over isometric orbit rings, with data links to
 * the three pillars and a scan sweep across the prism. SVG + CSS only; motion stops under
 * prefers-reduced-motion.
 */
export function HeroVisual({
  nodes,
  className,
}: {
  nodes?: [Node, Node, Node]
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative mx-auto aspect-square w-[80%] max-w-[34rem] sm:w-full',
        logoColorVars,
        className,
      )}
      aria-hidden
    >
      <div className="absolute inset-[4%] bg-[radial-gradient(circle,rgb(var(--glow)/0.3),transparent_60%)]" />
      <svg viewBox="0 0 600 600" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id="hv-link" x1="0" x2="1">
            <stop offset="0" stopColor="#3BB4CC" stopOpacity="0" />
            <stop offset=".5" stopColor="#3BB4CC" stopOpacity=".9" />
            <stop offset="1" stopColor="#1A8FC8" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="hv-scan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3BB4CC" stopOpacity="0" />
            <stop offset=".5" stopColor="#7FE3F2" stopOpacity=".55" />
            <stop offset="1" stopColor="#3BB4CC" stopOpacity="0" />
          </linearGradient>
          <clipPath id="hv-prism">
            <path d={shapes.prism} transform={logoTransform} />
          </clipPath>
          <path id="hv-orbit-a" d="M40 330a260 125 0 1 0 520 0a260 125 0 1 0-520 0" />
          <path id="hv-orbit-b" d="M95 330a205 98 0 1 1 410 0a205 98 0 1 1-410 0" />
        </defs>

        {/* Orbit rings (isometric ellipses). */}
        <g fill="none" strokeLinecap="round">
          <ellipse cx="300" cy="330" rx="290" ry="140" stroke="var(--line-strong)" />
          <ellipse
            cx="300"
            cy="330"
            rx="260"
            ry="125"
            stroke="#3BB4CC"
            strokeOpacity=".35"
            strokeDasharray="2 10"
            className="motion-safe:animate-dash [animation-duration:6s]"
          />
          <ellipse
            cx="300"
            cy="330"
            rx="205"
            ry="98"
            stroke="#1A8FC8"
            strokeOpacity=".4"
            strokeDasharray="14 18"
            className="motion-safe:animate-dash [animation-direction:reverse] [animation-duration:4s]"
          />
        </g>

        {/* Data links from the core to each pillar chip. */}
        <g fill="none" strokeWidth="1.5">
          {(nodes ? anchors : []).map((a, i) => (
            <path
              key={i}
              d={`M${CENTER.x} ${CENTER.y} Q ${(CENTER.x + a.x) / 2} ${a.y < CENTER.y ? a.y + 20 : a.y - 20} ${a.x} ${a.y}`}
              stroke="url(#hv-link)"
              strokeDasharray="4 8"
              className="motion-safe:animate-dash [animation-duration:2.2s]"
            />
          ))}
        </g>

        {/* Particles travelling the orbits. */}
        <g className="motion-reduce:hidden">
          <circle r="3.5" fill="#7FE3F2">
            <animateMotion dur="9s" repeatCount="indefinite">
              <mpath href="#hv-orbit-a" />
            </animateMotion>
          </circle>
          <circle r="2.5" fill="#3BB4CC">
            <animateMotion dur="7s" repeatCount="indefinite" begin="-3s">
              <mpath href="#hv-orbit-b" />
            </animateMotion>
          </circle>
          <circle r="2" fill="#2FA3DB">
            <animateMotion dur="12s" repeatCount="indefinite" begin="-6s">
              <mpath href="#hv-orbit-a" />
            </animateMotion>
          </circle>
        </g>

        {/* The complete DF18 logo, floating, with a scan sweep across the prism. */}
        <g className="motion-safe:animate-float">
          <LogoShapes transform={logoTransform} />
          <g clipPath="url(#hv-prism)">
            <rect
              x="200"
              y="140"
              width="200"
              height="60"
              fill="url(#hv-scan)"
              className="motion-reduce:hidden"
            >
              <animate attributeName="y" values="110;420;110" dur="6s" repeatCount="indefinite" />
            </rect>
          </g>
        </g>
      </svg>

      {/* Pillar chips. */}
      {nodes?.map((node, i) => {
        const a = anchors[i]!
        const theme = pillarTheme[node.key]
        return (
          <div
            key={node.key}
            className={cn(
              'absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 rounded-xl border bg-surface/90 py-2 pr-3.5 pl-2 shadow-card',
              theme.border,
            )}
            style={{ left: `${(a.x / 600) * 100}%`, top: `${(a.y / 600) * 100}%` }}
          >
            <span
              className={cn(
                'flex size-8 items-center justify-center rounded-lg',
                theme.bg,
                theme.text,
              )}
            >
              <Icon name={node.icon} className="size-4" />
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold whitespace-nowrap text-fg">
                {node.label}
              </span>
              <span className="hidden font-mono text-[10px] tracking-wider whitespace-nowrap text-subtle uppercase sm:block">
                {node.meta}
              </span>
            </span>
          </div>
        )
      })}
    </div>
  )
}
