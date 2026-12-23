import { describe, expect, it } from 'vitest'
import { ctaEvent, PGP_KEY_EVENT, track } from '@/lib/analytics'

describe('ctaEvent', () => {
  it('names CMS and hero buttons after their target', () => {
    expect(ctaEvent('/contact')).toBe('cta_contact')
    expect(ctaEvent('/contact?topic=soc#form')).toBe('cta_contact')
    expect(ctaEvent('/csirt/report-incident')).toBe('cta_report_incident')
    expect(ctaEvent('/csirt/rfc2350')).toBe('cta_rfc2350')
    expect(ctaEvent('/csirt')).toBe('cta_csirt')
    expect(ctaEvent('/solutions')).toBe('cta_solutions')
    expect(ctaEvent('/solutions/cyber-security/soc-mdr')).toBe('cta_solutions')
    expect(ctaEvent('/')).toBe('cta_home')
    expect(ctaEvent('#incident-form')).toBe('cta_incident_form')
    expect(ctaEvent('#services')).toBe('cta_services')
  })

  it('keeps contact details and other sites out of the name', () => {
    expect(ctaEvent('mailto:sirt@csirt.df18.co.id')).toBe('cta_email')
    expect(ctaEvent('tel:+622139731540')).toBe('cta_phone')
    expect(ctaEvent('https://partner.example/promo?ref=df18')).toBe('cta_external')
  })

  it('recognises the PGP key wherever it is served', () => {
    expect(ctaEvent('/pgp-key.asc')).toBe(PGP_KEY_EVENT)
    expect(ctaEvent('https://csirt.df18.co.id/pgp-key.asc')).toBe(PGP_KEY_EVENT)
  })

  it('always yields a name the beacon accepts', () => {
    for (const href of ['/', '/Über uns', `/${'x'.repeat(80)}`, '#', '/a/b/c/'])
      expect(ctaEvent(href)).toMatch(/^[a-z0-9_]{1,48}$/)
  })
})

describe('track', () => {
  it('does nothing on the server', () => {
    expect(() => track('ticket_track_requested')).not.toThrow()
  })
})
