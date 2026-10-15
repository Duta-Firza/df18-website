import { Button } from '@df18/ui/components/button'
import { Badge, Eyebrow, StatusDot } from '@df18/ui/components/eyebrow'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { Logo } from '@df18/ui/components/logo'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

export const metadata: Metadata = { title: 'Styleguide', robots: { index: false } }

const tokens = [
  ['bg', 'bg-bg'],
  ['surface', 'bg-surface'],
  ['surface-2', 'bg-surface-2'],
  ['elevated', 'bg-elevated'],
  ['fg', 'bg-fg'],
  ['muted', 'bg-muted'],
  ['primary', 'bg-primary'],
  ['accent', 'bg-accent'],
  ['cyber', 'bg-cyber'],
  ['power', 'bg-power'],
  ['banking', 'bg-banking'],
  ['danger', 'bg-danger'],
  ['success', 'bg-success'],
] as const

const brand = [
  ['Cyan', '#3BB4CC', 'bg-brand-cyan'],
  ['Blue', '#1A8FC8', 'bg-brand-blue'],
  ['Slate', '#3A4A5E', 'bg-brand-slate'],
  ['Navy', '#1C2A3A', 'bg-brand-navy'],
  ['Ink', '#060B15', 'bg-brand-ink'],
] as const

const logos = [
  ['df18-logo.svg', 'Full color — latar terang', 'bg-white'],
  ['df18-logo-dark.svg', 'Full color — latar gelap', 'bg-brand-ink'],
  ['df18-mark.svg', 'Mark', 'bg-white'],
  ['df18-mark-dark.svg', 'Mark — latar gelap', 'bg-brand-ink'],
  ['df18-logo-mono-black.svg', 'Monokrom hitam', 'bg-white'],
  ['df18-logo-mono-white.svg', 'Monokrom putih', 'bg-brand-ink'],
] as const

export default function StyleguidePage() {
  if (process.env.NODE_ENV === 'production' && !process.env.ENABLE_STYLEGUIDE) notFound()
  return (
    <Section>
      <Container className="flex flex-col gap-20">
        <SectionHeading
          eyebrow="Design system"
          title="DF18 Styleguide"
          description="Token, tipografi, komponen, dan aset brand. Gunakan toggle tema di header untuk membandingkan mode gelap dan terang."
        />

        <div className="flex flex-col gap-6">
          <Eyebrow>Logo</Eyebrow>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {logos.map(([file, label, bg]) => (
              <figure key={file} className="overflow-hidden rounded-2xl border border-line">
                <div className={`flex h-44 items-center justify-center p-6 ${bg}`}>
                  <Image
                    src={`/brand/${file}`}
                    alt={label}
                    width={240}
                    height={200}
                    className="max-h-full w-auto"
                    unoptimized
                  />
                </div>
                <figcaption className="flex justify-between border-t border-line bg-surface px-4 py-2 font-mono text-xs text-muted">
                  <span>{label}</span>
                  <span>{file}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="flex items-center gap-6 rounded-2xl border border-line bg-surface p-6">
            <Logo className="h-14 w-auto" />
            <Logo mark className="h-14 w-auto" />
            <p className="text-sm text-muted">
              Komponen &lt;Logo&gt; inline otomatis menyesuaikan tema.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <Eyebrow>Warna brand</Eyebrow>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {brand.map(([name, hex, cls]) => (
              <div key={name} className="overflow-hidden rounded-2xl border border-line">
                <div className={`h-20 ${cls}`} />
                <div className="bg-surface px-3 py-2 font-mono text-xs">
                  <p className="text-fg">{name}</p>
                  <p className="text-subtle">{hex}</p>
                </div>
              </div>
            ))}
          </div>
          <Eyebrow>Token tema</Eyebrow>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
            {tokens.map(([name, cls]) => (
              <div key={name} className="overflow-hidden rounded-xl border border-line">
                <div className={`h-14 ${cls}`} />
                <p className="bg-surface px-2 py-1.5 font-mono text-[11px] text-muted">{name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <Eyebrow>Tipografi</Eyebrow>
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-8">
            <p className="font-mono text-xs text-subtle">Display — Space Grotesk</p>
            <p className="font-display text-6xl font-semibold">Protect. Monitor. Evolve.</p>
            <p className="font-display text-4xl font-semibold">Fondasi digital yang aman</p>
            <p className="font-display text-2xl font-semibold">Managed Detection and Response</p>
            <p className="font-mono text-xs text-subtle">Body — Plus Jakarta Sans</p>
            <p className="max-w-2xl text-lg text-muted">
              DF18 menyatukan keamanan siber, solusi energi, dan teknologi perbankan inti dalam satu
              mitra.
            </p>
            <p className="font-mono text-xs text-subtle">Mono — JetBrains Mono</p>
            <p className="font-mono text-sm">DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075</p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <Eyebrow>Komponen</Eyebrow>
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="link">Link</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge>
              <StatusDot /> SOC 24/7
            </Badge>
            <Badge>ISO/IEC 27001</Badge>
            <Badge>
              <StatusDot tone="danger" /> Incident
            </Badge>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card-glow rounded-2xl p-6">card-glow (hover)</div>
            <div className="glass rounded-2xl border border-line p-6">glass</div>
            <div className="bg-hex-grid rounded-2xl border border-line p-6">bg-hex-grid</div>
          </div>
        </div>
      </Container>
    </Section>
  )
}
