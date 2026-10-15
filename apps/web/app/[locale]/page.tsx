import { ContactCta } from '@/components/sections/contact-cta'
import { CsirtSection } from '@/components/home/csirt-section'
import { Hero } from '@/components/home/hero'
import { PillarsSection } from '@/components/home/pillars-section'
import { PostureSection } from '@/components/home/posture-section'
import { ServicesSection } from '@/components/home/services-section'
import { ThreatsSection } from '@/components/home/threats-section'
import { TrustSection } from '@/components/home/trust-section'
import { WhySection } from '@/components/home/why-section'
import { getLocale } from '@/lib/locale'

export default async function HomePage() {
  const locale = await getLocale()
  return (
    <>
      <Hero locale={locale} />
      <PillarsSection locale={locale} />
      <WhySection locale={locale} />
      <ServicesSection locale={locale} />
      <CsirtSection locale={locale} />
      <TrustSection locale={locale} />
      <PostureSection locale={locale} />
      <ThreatsSection locale={locale} />
      <ContactCta locale={locale} />
    </>
  )
}
