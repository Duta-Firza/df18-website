'use client'

import { Send } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { replyAction } from '@/lib/actions/support-tickets'
import { AttachmentsField, FormMessage, SubmitButton, TextField, useFormAction } from './form-kit'

/** Customer reply with attachments; on success the page reloads with the new message. */
export function ReplyForm({
  locale,
  ticketId,
  reopens,
}: {
  locale: 'id' | 'en'
  ticketId: string
  /** Replying to a resolved/closed ticket reopens it — say so. */
  reopens: boolean
}) {
  const t = useTranslations('support.ticket')
  const f = useTranslations('support.form')
  const { state, formAction, pending, onSubmit } = useFormAction(replyAction)
  const err = state.fields ?? {}
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="ticketId" value={ticketId} />
      <TextField
        label={t('replyLabel')}
        name="message"
        required
        multiline
        rows={6}
        maxLength={20000}
        error={err.message}
        hint={reopens ? t('replyReopens') : undefined}
      />
      <AttachmentsField label={f('attachments')} locale={locale} error={err.files} />
      <FormMessage state={state} />
      <div>
        <SubmitButton pending={pending} pendingLabel={t('replying')} size="md">
          <Send aria-hidden />
          {t('replySubmit')}
        </SubmitButton>
      </div>
    </form>
  )
}
