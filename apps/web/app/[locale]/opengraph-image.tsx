import { logoSvg, palettes } from '@df18/ui/brand/logo-geometry'
import { ImageResponse } from 'next/og'
import { isLocale } from '@/i18n/request'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'DF18 — Cyber Security, Digital Power & Core Banking'

const headline = {
  id: 'Fondasi digital yang aman, bertenaga, dan andal.',
  en: 'Digital foundations that are secure, powered, and resilient.',
}

/** Default social card; pages without their own image inherit it. */
export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  const locale = isLocale(raw) ? raw : 'id'
  const logo = `data:image/svg+xml;base64,${Buffer.from(logoSvg({ palette: palettes.dark })).toString('base64')}`
  const pillars = ['Cyber Security', 'Digital Power', 'Core Banking']
  const colors = ['#3BB4CC', '#F5B83D', '#8F96FF']
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background:
          'radial-gradient(circle at 85% 20%, rgba(59,180,204,0.28), transparent 55%), #060b15',
        color: '#e6eff8',
      }}
    >
      <img src={logo} width={210} height={201} alt="" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 24, letterSpacing: 6, color: '#3BB4CC' }}>
          {'// PROTECT. MONITOR. EVOLVE.'}
        </div>
        <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.08, maxWidth: 980 }}>
          {headline[locale]}
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
          {pillars.map((p, i) => (
            <div
              key={p}
              style={{
                display: 'flex',
                fontSize: 22,
                padding: '8px 18px',
                borderRadius: 12,
                border: `2px solid ${colors[i]}`,
                color: colors[i],
              }}
            >
              {p}
            </div>
          ))}
        </div>
      </div>
    </div>,
    size,
  )
}
