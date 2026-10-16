import { describe, expect, it } from 'vitest'
import { authErrorKey } from '@/lib/support/auth-errors'
import { contentDisposition } from '@/lib/support/download'
import { linkify, safeHref } from '@/lib/support/linkify'

describe('linkify', () => {
  it('keeps plain text as one run', () => {
    expect(linkify('Halo,\nini pesan.')).toEqual([{ type: 'text', value: 'Halo,\nini pesan.' }])
  })

  it('links http(s) URLs and leaves sentence punctuation outside', () => {
    expect(linkify('Lihat https://df18.co.id/status?id=1. Terima kasih')).toEqual([
      { type: 'text', value: 'Lihat ' },
      {
        type: 'link',
        value: 'https://df18.co.id/status?id=1',
        href: 'https://df18.co.id/status?id=1',
      },
      { type: 'text', value: '. Terima kasih' },
    ])
  })

  it('handles brackets around and inside URLs', () => {
    const parts = linkify('(see https://en.wikipedia.org/wiki/Foo_(bar)) and [http://a.example/x]')
    expect(parts.filter((p) => p.type === 'link').map((p) => p.value)).toEqual([
      'https://en.wikipedia.org/wiki/Foo_(bar)',
      'http://a.example/x',
    ])
  })

  it('never links other schemes or markup', () => {
    for (const text of [
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      '<a href="https://evil.example">x</a>',
      'xhttps://not-a-word-boundary.example',
      'https://',
    ]) {
      const links = linkify(text).filter((p) => p.type === 'link')
      expect(links.every((l) => l.type === 'link' && /^https?:\/\//.test(l.href))).toBe(true)
      expect(links.some((l) => l.value.includes('"') || l.value.includes('<'))).toBe(false)
    }
    expect(linkify('javascript:alert(1)')).toEqual([{ type: 'text', value: 'javascript:alert(1)' }])
  })

  it('round-trips the original text', () => {
    const text = 'a https://x.example/(1) b, http://y.example/?q="z" c.'
    expect(
      linkify(text)
        .map((p) => p.value)
        .join(''),
    ).toBe(text)
  })

  it('safeHref accepts only http(s) with a host', () => {
    expect(safeHref('https://df18.co.id')).toBe('https://df18.co.id/')
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('ftp://df18.co.id')).toBeNull()
  })
})

describe('contentDisposition', () => {
  it('adds an ASCII fallback and the exact UTF-8 name', () => {
    expect(contentDisposition('laporan okt.pdf')).toBe(
      `attachment; filename="laporan okt.pdf"; filename*=UTF-8''laporan%20okt.pdf`,
    )
    expect(contentDisposition('bukti (1)*.png', 'inline')).toBe(
      `inline; filename="bukti (1)*.png"; filename*=UTF-8''bukti%20%281%29%2A.png`,
    )
    expect(contentDisposition('résumé.txt')).toBe(
      `attachment; filename="r_sum_.txt"; filename*=UTF-8''r%C3%A9sum%C3%A9.txt`,
    )
  })

  it('keeps quotes, separators and control characters out of the header', () => {
    const header = contentDisposition('a";b\r\nX-Evil: 1\\..\\c.txt')
    expect(header).not.toMatch(/[\r\n]/)
    expect(header).toMatch(/^attachment; filename="[^"]*"; filename\*=UTF-8''[\w%.!~-]+$/)
  })
})

describe('authErrorKey', () => {
  const apiError = (code: string, statusCode = 400) => ({ statusCode, body: { code } })
  it('maps Better Auth codes a customer can act on', () => {
    expect(authErrorKey(apiError('INVALID_EMAIL_OR_PASSWORD', 401))).toBe('invalidCredentials')
    expect(authErrorKey(apiError('EMAIL_NOT_VERIFIED', 403))).toBe('emailNotVerified')
    expect(authErrorKey(apiError('PASSWORD_COMPROMISED'))).toBe('passwordCompromised')
    expect(authErrorKey(apiError('USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL', 422))).toBe('userExists')
    expect(authErrorKey({ statusCode: 429, body: {} })).toBe('rate')
    expect(authErrorKey(apiError('TOKEN_EXPIRED'))).toBe('invalidToken')
  })
  it('falls back to a generic message', () => {
    expect(authErrorKey(new Error('boom'))).toBe('generic')
    expect(authErrorKey(apiError('SOMETHING_NEW'))).toBe('generic')
    expect(authErrorKey(null)).toBe('generic')
  })
})
