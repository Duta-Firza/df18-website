import type { ReactNode } from 'react'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

export type Crumb = { label: string; href?: string }

/** Shared hero for inner pages: breadcrumb, eyebrow, title, lead and an optional aside. */
export function PageHero({
  crumbs,
  eyebrow,
  eyebrowClassName,
  title,
  lead,
  actions,
  aside,
  notice,
}: {
  crumbs: Crumb[]
  eyebrow?: string
  eyebrowClassName?: string
  title: string
  lead?: string
  actions?: ReactNode
  aside?: ReactNode
  notice?: ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-hex-grid absolute inset-0 opacity-60 mask-radial" />
        <div className="absolute -top-64 left-1/4 size-[44rem] bg-[radial-gradient(circle,rgb(59_180_204/0.12),transparent_62%)]" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:px-8 lg:pt-14 lg:pb-20">
        <div className="flex flex-col gap-6">
          {crumbs.length ? (
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-subtle">
                {crumbs.map((crumb, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    {i > 0 ? <ChevronRight className="size-3" aria-hidden /> : null}
                    {crumb.href ? (
                      <Link href={crumb.href} className="hover:text-fg">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current="page" className="text-muted">
                        {crumb.label}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
          {notice}
          {eyebrow ? <Eyebrow className={eyebrowClassName}>{eyebrow}</Eyebrow> : null}
          <h1 className="text-4xl leading-[1.08] font-semibold text-fg sm:text-5xl lg:text-[3.5rem]">
            {title}
          </h1>
          {lead ? <p className="max-w-2xl text-lg leading-relaxed text-muted">{lead}</p> : null}
          {actions ? <div className="flex flex-wrap gap-3 pt-2">{actions}</div> : null}
        </div>
        {aside}
      </div>
    </section>
  )
}

/** Visible marker on drafted pages so reviewers know the copy still needs DF18 sign-off. */
export function DraftNotice({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 self-start rounded-lg border border-power/40 bg-power/10 px-3 py-1.5 font-mono text-xs text-fg">
      <span className="size-1.5 rounded-full bg-power" aria-hidden />
      {children}
    </p>
  )
}
