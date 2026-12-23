import { describe, expect, it } from 'vitest'
import { browserOf, deviceOf, isBot, osOf } from './classify'
import { ipInRanges, parseIpList } from './ip'
import { cleanEventName, cleanProps, cleanUtm, normalizePath, outboundTarget, referrerHost } from './normalize'
import { addDays, daysBetween, wibDay, wibDayStart, wibHour } from './time'

const chromeWin = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
const safariIphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
const androidTab = 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
const edgeMac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0'
const headless = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/141.0.0.0 Safari/537.36'

describe('user agents', () => {
  it('classifies device, browser and OS', () => {
    expect([deviceOf(chromeWin), browserOf(chromeWin), osOf(chromeWin)]).toEqual(['desktop', 'Chrome', 'Windows'])
    expect([deviceOf(safariIphone), browserOf(safariIphone), osOf(safariIphone)]).toEqual(['mobile', 'Safari', 'iOS'])
    expect([deviceOf(androidTab), osOf(androidTab)]).toEqual(['tablet', 'Android'])
    expect([browserOf(edgeMac), osOf(edgeMac)]).toEqual(['Edge', 'macOS'])
    expect(deviceOf(chromeWin, 390)).toBe('mobile')
  })
  it('drops bots and automation', () => {
    expect(isBot(headless)).toBe(true)
    expect(isBot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')).toBe(true)
    expect(isBot('WhatsApp/2.23.20.0')).toBe(true)
    expect(isBot('curl/8.7.1')).toBe(true)
    expect(isBot('')).toBe(true)
    expect(isBot(chromeWin)).toBe(false)
    expect(isBot(safariIphone)).toBe(false)
  })
})

describe('normalization', () => {
  it('strips query strings, locale prefixes and identifiers from paths', () => {
    expect(normalizePath('/en/about?utm_source=x#team')).toEqual({ path: '/about', locale: 'en' })
    expect(normalizePath('/en')).toEqual({ path: '/', locale: 'en' })
    expect(normalizePath('/support/tickets/DF-7K3M-9QX2')).toEqual({ path: '/support/tickets/:ticket', locale: 'id' })
    expect(normalizePath('/support/reset-password?token=abc')).toEqual({ path: '/support/reset-password', locale: 'id' })
    expect(normalizePath('/x/6ad10bb9d46fb5ed70bab540/')?.path).toBe('/x/:id')
    expect(normalizePath('/u/someone%40example.com')?.path).toBe('/u/:email')
    expect(normalizePath('/a/Xy7Zk2LmNoPqRsTuVwXyZ012345')?.path).toBe('/a/:token')
    expect(normalizePath('//double//slashes/')?.path).toBe('/double/slashes')
    expect(normalizePath('https://evil.com/')).toBeNull()
    expect(normalizePath(42)).toBeNull()
  })
  it('keeps only external referrer hosts and outbound host/path', () => {
    const own = ['df18.co.id', 'csirt.df18.co.id']
    expect(referrerHost('https://www.google.com/search?q=df18', own)).toBe('google.com')
    expect(referrerHost('https://df18.co.id/about', own)).toBeNull()
    expect(referrerHost('https://csirt.df18.co.id/', own)).toBeNull()
    expect(referrerHost('android-app://com.google.android.gm/', own)).toBeNull()
    expect(referrerHost('', own)).toBeNull()
    expect(outboundTarget('https://www.first.org/tlp/?x=1', own)).toBe('first.org/tlp')
    expect(outboundTarget('https://df18.co.id/contact', own)).toBeNull()
    expect(outboundTarget('mailto:sirt@csirt.df18.co.id', own)).toBeNull()
  })
  it('bounds UTM tags and custom events', () => {
    expect(cleanUtm({ s: ' Newsletter ', m: 'Email', x: 'nope', c: 'q4\u0000' })).toEqual({ s: 'newsletter', m: 'email', c: 'q4' })
    expect(cleanUtm({})).toBeUndefined()
    expect(cleanEventName('Contact_Submitted')).toBe('contact_submitted')
    expect(cleanEventName('drop table;')).toBeNull()
    expect(cleanProps({ a: 1, b: 'x', c: { nested: true }, 'bad key': 'y', d: true })).toEqual({ a: '1', b: 'x', d: 'true' })
  })
})

describe('ip ranges', () => {
  it('matches IPs and CIDRs, including IPv4-mapped IPv6', () => {
    const { ranges, invalid } = parseIpList(['10.0.0.0/8', '203.0.113.7', '2001:db8::/32', 'nope'])
    expect(invalid).toEqual(['nope'])
    expect(ipInRanges('10.20.30.40', ranges)).toBe(true)
    expect(ipInRanges('::ffff:203.0.113.7', ranges)).toBe(true)
    expect(ipInRanges('2001:db8::1', ranges)).toBe(true)
    expect(ipInRanges('192.168.1.1', ranges)).toBe(false)
    expect(ipInRanges('unknown', ranges)).toBe(false)
  })
})

describe('WIB days', () => {
  it('buckets instants by Jakarta time', () => {
    expect(wibDay(new Date('2026-10-15T17:30:00Z'))).toBe('2026-10-16')
    expect(wibHour(new Date('2026-10-15T17:30:00Z'))).toBe('00')
    expect(wibDayStart('2026-10-16').toISOString()).toBe('2026-10-15T17:00:00.000Z')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(daysBetween('2026-10-30', '2026-11-02')).toEqual(['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02'])
  })
})
