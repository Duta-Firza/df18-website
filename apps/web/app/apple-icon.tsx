import { logoSvg, palettes } from '@df18/ui/brand/logo-geometry'
import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  const mark = `data:image/svg+xml;base64,${Buffer.from(logoSvg({ palette: palettes.dark, mark: true })).toString('base64')}`
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#060b15',
      }}
    >
      <img src={mark} width={128} height={156} alt="" />
    </div>,
    size,
  )
}
