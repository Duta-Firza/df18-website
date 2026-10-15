import { t as tr, type Locale, type Localized } from '@df18/content'
import { SectionHeading } from '@df18/ui/components/layout'

/** CMS heading (eyebrow/title/description) → SectionHeading. */
export function BlockHeading({
  data,
  locale,
  align,
  className,
}: {
  data: { eyebrow?: Localized; title?: Localized; description?: Localized }
  locale: Locale
  align?: 'left' | 'center'
  className?: string
}) {
  if (!data.title) return null
  return (
    <SectionHeading
      align={align}
      className={className}
      eyebrow={data.eyebrow ? tr(data.eyebrow, locale) : undefined}
      title={tr(data.title, locale)}
      description={data.description ? tr(data.description, locale) : undefined}
    />
  )
}
