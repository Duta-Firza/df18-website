'use client'

import { MailCheck } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { trackTicketAction } from '@/lib/actions/support-tickets'
import { track } from '@/lib/analytics'
import { Altcha, FormMessage, SubmitButton, TextField, useFormAction } from './form-kit'

/** "Track my ticket": always answers with the same neutral confirmation. */
export function TrackForm({
  locale,
  defaultTrackingId,
}: {
  locale: 'id' | 'en'
  defaultTrackingId?: string
}) {
  const [round, setRound] = useState(0)
  return (
    <TrackFormInner
      key={round}
      locale={locale}
      defaultTrackingId={defaultTrackingId}
      onAgain={() => setRound((n) => n + 1)}
    />
  )
}

function TrackFormInner({
  locale,
  defaultTrackingId,
  onAgain,
}: {
  locale: 'id' | 'en'
  defaultTrackingId?: string
  onAgain: () => void
}) {
  const t = useTranslations('support.track')
  const { state, formAction, pending, onSubmit } = useFormAction(trackTicketAction)
  const err = state.fields ?? {}

  useEffect(() => {
    if (state.status === 'success') track('ticket_track_requested')
  }, [state])

  if (state.status === 'success') {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 rounded-2xl border border-success/40 bg-success/10 p-6"
      >
        <MailCheck className="size-7 text-success" aria-hidden />
        <p className="text-fg">{state.message}</p>
        <button
          type="button"
          onClick={onAgain}
          className="text-sm text-primary underline underline-offset-4"
        >
          {t('again')}
        </button>
      </div>
    )
  }

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <TextField
        label={t('trackingId')}
        name="trackingId"
        required
        defaultValue={defaultTrackingId}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={20}
        hint={t('trackingHint')}
        error={err.trackingId}
      />
      <TextField
        label={t('email')}
        name="email"
        type="email"
        required
        autoComplete="email"
        maxLength={254}
        error={err.email}
      />
      <Altcha locale={locale} reset={state.resetCaptcha ? state : null} />
      <FormMessage state={state} />
      <div>
        <SubmitButton pending={pending} pendingLabel={t('submitting')}>
          {t('submit')}
        </SubmitButton>
      </div>
    </form>
  )
}
