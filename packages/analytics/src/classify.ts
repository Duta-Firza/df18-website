/**
 * User-agent classification without third-party parsers: coarse device/browser/OS families are all
 * the dashboard needs. `isBot` drops crawlers, link-preview fetchers, monitors and automation.
 */
export type Device = 'mobile' | 'tablet' | 'desktop'

const BOT =
  /bot\b|bot\/|crawl|spider|slurp|scrap|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|skype|curl\/|wget|python|java\/|go-http|okhttp|axios|node-fetch|undici|phantom|puppeteer|playwright|selenium|semrush|ahrefs|mj12|dotbot|yandex|baidu|petalbot|bytespider|gptbot|claude|ccbot|perplexity|applebot|chrome-lighthouse/i

export function isBot(ua: string | null | undefined): boolean {
  return !ua || ua.length < 20 || BOT.test(ua)
}

export function deviceOf(ua: string, width?: number): Device {
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua)) return 'tablet'
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) return 'mobile'
  // Desktop-class UA on a phone-sized window (e.g. "request desktop site").
  if (width && width > 0 && width < 600) return 'mobile'
  return 'desktop'
}

export function browserOf(ua: string): string {
  if (/FBAN|FBAV|Instagram|Line\/|MicroMessenger/i.test(ua)) return 'In-app'
  if (/Edg(e|A|iOS)?\//.test(ua)) return 'Edge'
  if (/OPR\/|Opera/.test(ua)) return 'Opera'
  if (/SamsungBrowser/.test(ua)) return 'Samsung Internet'
  if (/Firefox|FxiOS/.test(ua)) return 'Firefox'
  if (/Chrome|CriOS|Chromium/.test(ua)) return 'Chrome'
  if (/Safari/.test(ua) && /Version\//.test(ua)) return 'Safari'
  return 'Lainnya'
}

export function osOf(ua: string): string {
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS'
  if (/Android/.test(ua)) return 'Android'
  if (/CrOS/.test(ua)) return 'ChromeOS'
  if (/Windows/.test(ua)) return 'Windows'
  if (/Mac OS X|Macintosh/.test(ua)) return 'macOS'
  if (/Linux/.test(ua)) return 'Linux'
  return 'Lainnya'
}
