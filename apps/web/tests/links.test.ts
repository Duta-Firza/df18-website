import { describe, expect, it } from 'vitest'
import { absoluteUrl, canonicalPath, href } from '@/lib/links'
import type { SiteContext } from '@/lib/site-context'

const web = 'https://df18.co.id'
const csirt = 'https://csirt.df18.co.id'
const corporate: SiteContext = { site: 'corporate', webUrl: web, csirtUrl: csirt }
const csirtSite: SiteContext = { site: 'csirt', webUrl: web, csirtUrl: csirt }
const singleDomain: SiteContext = { site: 'corporate', webUrl: web, csirtUrl: null }

describe('href', () => {
  it('keeps Indonesian unprefixed and English under /en', () => {
    expect(href('id', '/about', corporate)).toBe('/about')
    expect(href('en', '/about', corporate)).toBe('/en/about')
    expect(href('en', '/', corporate)).toBe('/en')
  })
  it('makes CSIRT links absolute from the main host', () => {
    expect(href('id', '/csirt/rfc2350', corporate)).toBe(`${csirt}/rfc2350`)
    expect(href('en', '/csirt', corporate)).toBe(`${csirt}/en`)
  })
  it('keeps CSIRT links relative on the CSIRT host, corporate links absolute', () => {
    expect(href('id', '/csirt/rfc2350', csirtSite)).toBe('/rfc2350')
    expect(href('id', '/csirt', csirtSite)).toBe('/')
    expect(href('en', '/contact', csirtSite)).toBe(`${web}/en/contact`)
  })
  it('serves CSIRT under /csirt without a separate host', () => {
    expect(href('id', '/csirt/rfc2350', singleDomain)).toBe('/csirt/rfc2350')
  })
  it('never prefixes files and non-page routes with /en', () => {
    expect(href('en', '/pgp-key.asc', csirtSite)).toBe(`${web}/pgp-key.asc`)
    expect(href('en', '/pgp-key.asc', corporate)).toBe('/pgp-key.asc')
    expect(href('en', '/feed.xml', corporate)).toBe('/feed.xml')
    expect(href('en', '/media/logo.png', corporate)).toBe('/media/logo.png')
    expect(href('en', '/newsroom', corporate)).toBe('/en/newsroom')
  })
  it('passes through external, mailto and hash links', () => {
    expect(href('en', 'https://example.com', corporate)).toBe('https://example.com')
    expect(href('en', 'mailto:a@b.c', corporate)).toBe('mailto:a@b.c')
    expect(href('en', '#top', corporate)).toBe('#top')
  })
})

describe('absoluteUrl / canonicalPath', () => {
  it('builds absolute URLs for the current host', () => {
    expect(absoluteUrl('en', '/csirt/rfc2350', csirtSite)).toBe(`${csirt}/en/rfc2350`)
    expect(absoluteUrl('id', '/about', corporate)).toBe(`${web}/about`)
  })
  it('restores the /csirt prefix from CSIRT-host pathnames', () => {
    expect(canonicalPath('/en/rfc2350', csirtSite)).toBe('/csirt/rfc2350')
    expect(canonicalPath('/', csirtSite)).toBe('/csirt')
    expect(canonicalPath('/id/csirt/rfc2350', csirtSite)).toBe('/csirt/rfc2350')
    expect(canonicalPath('/en/about', corporate)).toBe('/about')
  })
})
