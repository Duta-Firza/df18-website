import { shapes } from '@df18/ui/brand/logo-geometry'
import { cn } from '@df18/ui/lib/cn'
import { Icon } from '@/components/icon'
import { pillarTheme } from '@/lib/pillar-theme'
import type { IconName, PillarKey } from '@df18/content'

type Node = { key: PillarKey; icon: IconName; label: string; meta: string }

/**
 * Isometric hero illustration built from the logo's prism: orbit rings, data links to the three
 * pillars and a scan sweep. SVG + CSS only; motion is disabled under prefers-reduced-motion.
 */
export function HeroVisual({ nodes }: { nodes: [Node, Node, Node] }) {
  // Node anchors in the 600×600 viewBox, matching the absolutely positioned chips below.
  const anchors = [
    { x: 92, y: 168 },
    { x: 512, y: 236 },
    { x: 150, y: 470 },
  ]
  return (
    <div
      className="relative mx-auto aspect-square w-[76%] max-w-[34rem] sm:w-full [--hv-slate-d:#1C2A3A] [--hv-slate-l:#3A4A5E] dark:[--hv-slate-d:#2B3B50] dark:[--hv-slate-l:#4E6179]"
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
            <path d={shapes.prism} transform="translate(300 300) scale(.46) translate(-503 -422)" />
          </clipPath>
          <path id="hv-orbit-a" d="M60 330a240 120 0 1 0 480 0a240 120 0 1 0-480 0" />
          <path id="hv-orbit-b" d="M110 330a190 95 0 1 1 380 0a190 95 0 1 1-380 0" />
        </defs>

        {/* Orbit rings (isometric ellipses). */}
        <g fill="none" strokeLinecap="round">
          <ellipse cx="300" cy="330" rx="270" ry="135" stroke="var(--line-strong)" />
          <ellipse
            cx="300"
            cy="330"
            rx="240"
            ry="120"
            stroke="#3BB4CC"
            strokeOpacity=".35"
            strokeDasharray="2 10"
            className="motion-safe:animate-dash [animation-duration:6s]"
          />
          <ellipse
            cx="300"
            cy="330"
            rx="190"
            ry="95"
            stroke="#1A8FC8"
            strokeOpacity=".4"
            strokeDasharray="14 18"
            className="motion-safe:animate-dash [animation-duration:4s] [animation-direction:reverse]"
          />
          <ellipse
            cx="300"
            cy="330"
            rx="130"
            ry="65"
            stroke="var(--line-strong)"
            strokeDasharray="1 6"
          />
        </g>

        {/* Data links from the core to each pillar node. */}
        <g fill="none" strokeWidth="1.5">
          {anchors.map((a, i) => (
            <path
              key={i}
              d={`M300 300 Q ${(300 + a.x) / 2} ${Math.min(300, a.y) - 40} ${a.x} ${a.y}`}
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

        {/* The DF18 prism, floating. */}
        <g className="motion-safe:animate-float [transform-box:fill-box]">
          <g transform="translate(300 300) scale(.46) translate(-503 -422)">
            <path d={shapes.topLeft} fill="var(--hv-slate-l)" />
            <path d={shapes.topRight} fill="var(--hv-slate-d)" />
            <path d={shapes.bottomLeft} fill="var(--hv-slate-l)" />
            <path d={shapes.bottomRight} fill="var(--hv-slate-d)" />
            <path d={shapes.prismLeft} fill="#3BB4CC" />
            <path d={shapes.prismRight} fill="#1A8FC8" />
            <path d={shapes.f} fill="#fff" />
          </g>
          <g clipPath="url(#hv-prism)">
            <rect
              x="200"
              y="140"
              width="200"
              height="60"
              fill="url(#hv-scan)"
              className="motion-reduce:hidden"
            >
              <animate attributeName="y" values="120;420;120" dur="6s" repeatCount="indefinite" />
            </rect>
          </g>
        </g>
      </svg>

      {/* Pillar chips. */}
      {nodes.map((node, i) => {
        const a = anchors[i]!
        const theme = pillarTheme[node.key]
        return (
          <div
            key={node.key}
            className={cn(
              'absolute flex -translate-x-1/2 bg-surface/90 -translate-y-1/2 items-center gap-2.5 rounded-xl border py-2 pr-3.5 pl-2 shadow-card',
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
