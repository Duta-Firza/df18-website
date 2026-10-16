import { Eyebrow } from '@df18/ui/components/eyebrow'
import { cn } from '@df18/ui/lib/cn'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Crumb } from '@/components/solutions/page-hero'

/** Compact page header for the portal's inner pages (forms, ticket view, account). */
export function SupportHeader({
  crumbs,
  eyebrow,
  title,
  titleClassName,
  lead,
  children,
}: {
  crumbs: Crumb[]
  eyebrow?: ReactNode
  title: ReactNode
  titleClassName?: string
  lead?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-hex-grid absolute inset-0 opacity-50 mask-radial" />
        <div className="absolute -top-72 left-1/4 size-[40rem] bg-[radial-gradient(circle,rgb(59_180_204/0.1),transparent_62%)]" />
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 pt-8 pb-10 sm:px-6 lg:px-8 lg:pt-12 lg:pb-12">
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
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1
          className={cn(
            'max-w-4xl text-3xl leading-[1.12] font-semibold text-fg sm:text-4xl',
            titleClassName,
          )}
        >
          {title}
        </h1>
        {lead ? (
          <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{lead}</p>
        ) : null}
        {children}
      </div>
    </section>
  )
}

/** Centered card for sign-in, registration and password pages. */
export function AuthShell({
  title,
  lead,
  children,
  footer,
  notice,
  back,
}: {
  title: string
  lead?: string
  children: ReactNode
  footer?: ReactNode
  notice?: ReactNode
  /** Link back to the portal home, shown above the card. */
  back?: { href: string; label: string }
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="bg-hex-grid absolute inset-0 -z-10 opacity-50 mask-radial" />
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-12 sm:px-6 sm:py-16">
        {back ? (
          <Link
            href={back.href}
            className="inline-flex items-center gap-1.5 self-start font-mono text-xs text-subtle hover:text-fg"
          >
            <ChevronLeft className="size-3.5" aria-hidden />
            {back.label}
          </Link>
        ) : null}
        <div className="card-glow flex flex-col gap-6 rounded-3xl p-6 sm:p-9">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-fg sm:text-3xl">{title}</h1>
            {lead ? <p className="text-sm leading-relaxed text-muted">{lead}</p> : null}
          </div>
          {notice}
          {children}
        </div>
        {footer ? <div className="text-center text-sm text-muted">{footer}</div> : null}
      </div>
    </section>
  )
}
