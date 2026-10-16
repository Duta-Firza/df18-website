'use client'

import { cn } from '@df18/ui/lib/cn'
import { Star } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useId, useState } from 'react'
import { rateTicketAction } from '@/lib/actions/support-tickets'
import { FieldError, FormMessage, SubmitButton, TextField, useFormAction } from './form-kit'

const scale = [1, 2, 3, 4, 5] as const

/**
 * 1–5 satisfaction rating. The stars are real radio buttons (visually hidden): Tab reaches the
 * group, arrow keys change the rating, and each option has a spoken label ("4 of 5 — Satisfied").
 */
export function CsatForm({ locale, ticketId }: { locale: 'id' | 'en'; ticketId: string }) {
  const t = useTranslations('support.csat')
  const { state, formAction, pending, onSubmit } = useFormAction(rateTicketAction)
  const [value, setValue] = useState(0)
  const [hover, setHover] = useState(0)
  const id = useId()
  const err = state.fields ?? {}
  const shown = hover || value

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="ticketId" value={ticketId} />
      <div className="flex flex-col gap-2">
        <p id={`${id}-label`} className="text-sm font-medium text-fg">
          {t('rating')}
          <span aria-hidden> *</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div
            role="radiogroup"
            aria-labelledby={`${id}-label`}
            aria-required
            aria-invalid={Boolean(err.rating)}
            aria-describedby={err.rating ? `${id}-error` : undefined}
            className="-ml-1 flex"
            onMouseLeave={() => setHover(0)}
          >
            {scale.map((n) => (
              <label
                key={n}
                className="cursor-pointer rounded-lg p-1 has-focus-visible:outline-2 has-focus-visible:outline-primary"
                onMouseEnter={() => setHover(n)}
              >
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={value === n}
                  onChange={() => setValue(n)}
                  className="sr-only"
                />
                <Star
                  aria-hidden
                  className={cn(
                    'size-8 transition-colors sm:size-9',
                    n <= shown ? 'fill-power text-power' : 'text-line-strong',
                  )}
                />
                <span className="sr-only">{t('option', { n, label: t(`scale_${n}`) })}</span>
              </label>
            ))}
          </div>
          <span aria-hidden className="min-h-5 text-sm text-muted">
            {shown ? t(`scale_${shown}`) : null}
          </span>
        </div>
        <FieldError id={`${id}-error`} message={err.rating} />
      </div>
      <TextField
        label={t('comment')}
        name="comment"
        multiline
        rows={3}
        maxLength={2000}
        hint={t('commentHint')}
        error={err.comment}
      />
      <FormMessage state={state} />
      <div>
        <SubmitButton pending={pending} pendingLabel={t('submitting')} size="md">
          {t('submit')}
        </SubmitButton>
      </div>
    </form>
  )
}
