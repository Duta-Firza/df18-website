import { describe, expect, it } from 'vitest'
import { parseFeed, toPlainText } from './parse-feed'

describe('parseFeed', () => {
  it('parses RSS 2.0 and strips markup from text', () => {
    const xml = `<?xml version="1.0"?><rss version="2.0"><channel>
      <item><title>CVE-2026-1 &lt;b&gt;Bold&lt;/b&gt; issue</title><link>https://msrc.microsoft.com/a</link><guid>1</guid>
        <pubDate>Tue, 13 Oct 2026 07:00:00 GMT</pubDate><description><![CDATA[<p>Hello <script>alert(1)</script>world &amp; more</p>]]></description></item>
      <item><title>Newer</title><link>https://example.com/b</link><pubDate>Wed, 14 Oct 2026 07:00:00 GMT</pubDate></item>
      <item><title>Bad link</title><link>javascript:alert(1)</link></item>
    </channel></rss>`
    const items = parseFeed(xml)
    expect(items.map((i) => i.title)).toEqual(['Newer', 'CVE-2026-1 Bold issue'])
    expect(items[1]!.summary).toBe('Hello world & more')
    expect(items[0]!.guid).toBe('https://example.com/b')
  })
  it('parses Atom', () => {
    const xml = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><id>urn:1</id><title type="html">Atom item</title>
      <link rel="alternate" href="https://example.com/atom"/><updated>2026-10-10T00:00:00Z</updated><summary>Short</summary></entry></feed>`
    expect(parseFeed(xml)).toMatchObject([
      { guid: 'urn:1', title: 'Atom item', link: 'https://example.com/atom', summary: 'Short' },
    ])
  })
  it('truncates long text', () => {
    expect(toPlainText('a'.repeat(500), 10)).toHaveLength(10)
  })
})
