'use client'

const copy = {
  id: { label: 'Mode pratinjau — menampilkan draf', exit: 'Keluar pratinjau' },
  en: { label: 'Preview mode — showing draft', exit: 'Exit preview' },
}

/**
 * Shown while draft mode is on (editor opened a preview from the admin). The exit link is a plain
 * anchor (never prefetched) that returns to the current page without draft mode.
 */
export function PreviewBanner({ locale }: { locale: 'id' | 'en' }) {
  const t = copy[locale]
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      <div
        role="status"
        className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl border border-power/50 bg-elevated/95 px-4 py-2.5 text-sm text-fg shadow-2xl backdrop-blur"
      >
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="size-2 animate-pulse rounded-full bg-power" aria-hidden />
          {t.label}
        </span>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- route handler; a <Link> would prefetch it and drop the cookie */}
        <a
          href="/api/preview/exit"
          onClick={(e) => {
            const { pathname, search } = window.location
            e.currentTarget.href = `/api/preview/exit?path=${encodeURIComponent(pathname + search)}`
          }}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t.exit}
        </a>
      </div>
    </div>
  )
}
