'use client'

import {
  impactLabels,
  impactLevels,
  incidentTypeLabels,
  incidentTypes,
  ongoingLabels,
  ongoingStates,
  reportTimezones,
  reportTypeLabels,
  reportTypes,
  tlpLabels,
  tlpLevels,
  type ImpactLevel,
  type ReportType,
  type TlpLevel,
} from '@df18/ticketing'
import { buttonVariants } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { ArrowUpRight, CheckCircle2, ExternalLink, KeyRound, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { CopyButton } from '@/components/blocks/copy-button'
import {
  Altcha,
  AttachmentsField,
  ConsentField,
  FieldError,
  FormMessage,
  Honeypot,
  SubmitButton,
  TextField,
  useFormAction,
} from '@/components/support/form-kit'
import { fieldClass, impactTone, labelClass, Notice, TlpChip } from '@/components/support/ui'
import { submitIncidentAction } from '@/lib/actions/incident'
import { PGP_KEY_EVENT, track } from '@/lib/analytics'
import type { IncidentFormState } from '@/lib/support/form-state'

type Locale = 'id' | 'en'

export type IncidentFormProps = {
  locale: Locale
  privacyHref: string
  /** Absolute URL of the DF18-CSIRT public key (`/pgp-key.asc`). */
  keyUrl: string
  csirtEmail: string
}

const FIRST_TLP_URL = 'https://www.first.org/tlp/'

/** `?update=DF-XXXX-XXXX` (from "send an update" links) preselects an update to that report. */
function trackingFromQuery(value: string | null) {
  const v = value?.trim().toUpperCase() ?? ''
  return /^[0-9A-Z -]{8,20}$/.test(v) ? v : undefined
}

/**
 * DF18-CSIRT incident report (RFC 2350 §6), grouped like the RFC: reporter, report type, incident,
 * classification (TLP), description with evidence. Answers from the server keep what was typed.
 */
export function IncidentForm(props: IncidentFormProps) {
  const updateId = trackingFromQuery(useSearchParams().get('update'))
  const [round, setRound] = useState(0)
  return (
    <IncidentFormInner
      key={round}
      {...props}
      updateId={updateId}
      onAgain={() => setRound((n) => n + 1)}
    />
  )
}

function IncidentFormInner({
  locale,
  privacyHref,
  keyUrl,
  csirtEmail,
  updateId,
  onAgain,
}: IncidentFormProps & { updateId?: string; onAgain: () => void }) {
  const t = useTranslations('incident')
  const { state, formAction, pending, onSubmit } =
    useFormAction<IncidentFormState>(submitIncidentAction)
  const err = state.fields ?? {}
  const formRef = useRef<HTMLFormElement>(null)
  const [reportType, setReportType] = useState<ReportType>(updateId ? 'update' : 'incident')
  const [incidentType, setIncidentType] = useState('')
  const [tlp, setTlp] = useState<TlpLevel>('amber')
  const ids = { incidentType: useId(), timezone: useId(), tlp: useId() }

  // Long form: after a validation error, take the reporter to the first field to fix.
  useEffect(() => {
    if (state.status !== 'error' || !state.fields) return
    const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    const target =
      invalid?.getAttribute('role') === 'radiogroup'
        ? invalid.querySelector<HTMLElement>('input')
        : invalid
    target?.focus()
  }, [state])

  useEffect(() => {
    if (state.status === 'success' && state.report)
      track('incident_reported', { kind: state.report.kind, impact: state.report.impact })
  }, [state])

  if (state.status === 'success' && state.report)
    return <IncidentSuccess report={state.report} onAgain={onAgain} />

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-10"
    >
      <input type="hidden" name="locale" value={locale} />
      <Honeypot />

      <Part n={1} title={t('reporterTitle')} lead={t('reporterLead')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label={t('name')}
            name="name"
            required
            autoComplete="name"
            maxLength={120}
            error={err.name}
          />
          <TextField
            label={t('email')}
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            hint={t('emailHint')}
            error={err.email}
          />
          <TextField
            label={t('organization')}
            name="organization"
            required
            autoComplete="organization"
            maxLength={160}
            error={err.organization}
          />
          <TextField
            label={t('position')}
            name="position"
            autoComplete="organization-title"
            maxLength={120}
            error={err.position}
          />
          <TextField
            label={t('phone')}
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            hint={t('phoneHint')}
            error={err.phone}
          />
        </div>
      </Part>

      <Part n={2} title={t('reportTitle')} lead={t('reportLead')}>
        <ChoiceGroup label={t('reportType')} error={err.reportType} required>
          <div className="grid gap-2 sm:grid-cols-2">
            {reportTypes.map((type) => (
              <ChoiceCard key={type}>
                <input
                  type="radio"
                  name="reportType"
                  value={type}
                  checked={reportType === type}
                  onChange={() => setReportType(type)}
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                />
                <span className="font-medium text-fg">{reportTypeLabels[type][locale]}</span>
              </ChoiceCard>
            ))}
          </div>
        </ChoiceGroup>
        {reportType === 'update' ? (
          <TextField
            label={t('relatedTrackingId')}
            name="relatedTrackingId"
            required
            defaultValue={updateId}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
            hint={t('relatedTrackingHint')}
            error={err.relatedTrackingId}
            className="sm:max-w-sm"
          />
        ) : null}
      </Part>

      <Part n={3} title={t('incidentTitle')} lead={t('incidentLead')}>
        <div className={labelClass}>
          <label htmlFor={ids.incidentType}>
            {t('incidentType')}
            <span aria-hidden> *</span>
          </label>
          <select
            id={ids.incidentType}
            name="incidentType"
            value={incidentType}
            onChange={(e) => setIncidentType(e.currentTarget.value)}
            aria-required
            aria-invalid={Boolean(err.incidentType)}
            aria-describedby={err.incidentType ? `${ids.incidentType}-error` : undefined}
            className={fieldClass}
          >
            <option value="" disabled>
              {t('incidentTypePlaceholder')}
            </option>
            {incidentTypes.map((type) => (
              <option key={type} value={type}>
                {incidentTypeLabels[type][locale]}
              </option>
            ))}
          </select>
          <FieldError id={`${ids.incidentType}-error`} message={err.incidentType} />
        </div>
        {incidentType === 'other' ? (
          <TextField
            label={t('incidentTypeOther')}
            name="incidentTypeOther"
            required
            maxLength={120}
            error={err.incidentTypeOther}
          />
        ) : null}

        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_9.5rem]">
          <TextField
            label={t('occurredAt')}
            name="occurredAt"
            type="datetime-local"
            required
            hint={t('occurredHint')}
            error={err.occurredAt}
            className="min-w-0"
          />
          <TextField
            label={t('detectedAt')}
            name="detectedAt"
            type="datetime-local"
            error={err.detectedAt}
            className="min-w-0"
          />
          <div className={labelClass}>
            <label htmlFor={ids.timezone}>{t('timezone')}</label>
            <select
              id={ids.timezone}
              name="timezone"
              defaultValue="WIB"
              aria-invalid={Boolean(err.timezone)}
              aria-describedby={err.timezone ? `${ids.timezone}-error` : undefined}
              className={fieldClass}
            >
              {Object.entries(reportTimezones).map(([zone, minutes]) => (
                <option key={zone} value={zone}>
                  {minutes ? `${zone} (UTC+${minutes / 60})` : zone}
                </option>
              ))}
            </select>
            <FieldError id={`${ids.timezone}-error`} message={err.timezone} />
          </div>
        </div>

        <ChoiceGroup label={t('ongoing')} error={err.ongoing} required>
          <div className="flex flex-wrap gap-2">
            {ongoingStates.map((s) => (
              <ChoiceCard key={s} compact>
                <input
                  type="radio"
                  name="ongoing"
                  value={s}
                  className="size-4 shrink-0 accent-primary"
                />
                <span className="text-fg">{ongoingLabels[s][locale]}</span>
              </ChoiceCard>
            ))}
          </div>
        </ChoiceGroup>

        <ChoiceGroup label={t('impact')} hint={t('impactHint')} error={err.impact} required>
          <div className="grid gap-2 sm:grid-cols-2">
            {impactLevels.map((level) => (
              <ImpactOption key={level} level={level} label={impactLabels[level][locale]} />
            ))}
          </div>
        </ChoiceGroup>
        <TextField
          label={t('impactDescription')}
          name="impactDescription"
          multiline
          rows={3}
          maxLength={4000}
          hint={t('impactDescriptionHint')}
          error={err.impactDescription}
        />
        <TextField
          label={t('affectedAssets')}
          name="affectedAssets"
          multiline
          rows={4}
          maxLength={4000}
          spellCheck={false}
          hint={t('affectedAssetsHint')}
          error={err.affectedAssets}
        />
        <TextField
          label={t('actionsTaken')}
          name="actionsTaken"
          multiline
          rows={3}
          maxLength={4000}
          hint={t('actionsTakenHint')}
          error={err.actionsTaken}
        />
      </Part>

      <Part n={4} title={t('classificationTitle')} lead={t('classificationLead')}>
        <div className={labelClass}>
          <label htmlFor={ids.tlp} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              {t('tlp')}
              <span aria-hidden> *</span>
            </span>
            <span aria-hidden>
              <TlpChip tlp={tlp} />
            </span>
          </label>
          <select
            id={ids.tlp}
            name="tlp"
            value={tlp}
            onChange={(e) => setTlp(e.currentTarget.value as TlpLevel)}
            aria-required
            aria-invalid={Boolean(err.tlp)}
            aria-describedby={`${ids.tlp}-hint${err.tlp ? ` ${ids.tlp}-error` : ''}`}
            className={fieldClass}
          >
            {tlpLevels.map((level) => (
              <option key={level} value={level}>
                {tlpLabels[level][locale]}
              </option>
            ))}
          </select>
          <span id={`${ids.tlp}-hint`} className="text-xs leading-relaxed font-normal text-subtle">
            {t('tlpHint')}{' '}
            <a
              href={FIRST_TLP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
            >
              {t('tlpLink')}
              <ExternalLink className="size-3" aria-hidden />
            </a>
          </span>
          <FieldError id={`${ids.tlp}-error`} message={err.tlp} />
        </div>
        {tlp === 'red' ? (
          <Notice tone="danger" className="[&_a]:font-medium [&_a]:text-fg [&_a]:underline">
            <p className="font-semibold">{t('tlpRedTitle')}</p>
            <p className="mt-1 text-muted">
              {t.rich('tlpRedBody', {
                email: csirtEmail,
                mail: (chunks) => <a href={`mailto:${csirtEmail}`}>{chunks}</a>,
                key: (chunks) => (
                  <a
                    href={keyUrl}
                    data-analytics={PGP_KEY_EVENT}
                    className="inline-flex items-center gap-1"
                  >
                    <KeyRound className="size-3.5" aria-hidden />
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </Notice>
        ) : null}
      </Part>

      <Part n={5} title={t('descriptionTitle')} lead={t('descriptionLead')}>
        <TextField
          label={t('subject')}
          name="subject"
          required
          maxLength={200}
          autoComplete="off"
          hint={t('subjectHint')}
          error={err.subject}
        />
        <TextField
          label={t('description')}
          name="description"
          required
          multiline
          rows={8}
          maxLength={20000}
          hint={t('descriptionHint')}
          error={err.description}
        />
        <AttachmentsField
          label={t('evidence')}
          locale={locale}
          hint={t('evidenceHint')}
          error={err.files}
        />
      </Part>

      <div className="flex flex-col gap-5 border-t border-line pt-8">
        <ConsentField
          error={err.consent}
          label={t.rich('consent', {
            link: (chunks) => (
              <Link href={privacyHref} className="text-primary underline underline-offset-4">
                {chunks}
              </Link>
            ),
          })}
        />
        <Altcha locale={locale} reset={state.resetCaptcha ? state : null} />
        <FormMessage state={state} />
        <div className="flex flex-wrap items-center gap-4">
          <SubmitButton pending={pending} pendingLabel={t('submitting')}>
            {t('submit')}
          </SubmitButton>
          <p className="text-xs text-subtle">{t('requiredNote')}</p>
        </div>
      </div>
    </form>
  )
}

/** One numbered group of the form. */
function Part({
  n,
  title,
  lead,
  children,
}: {
  n: number
  title: string
  lead: string
  children: ReactNode
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-5 border-t border-line pt-8 first-of-type:border-0 first-of-type:pt-0">
      <legend className="float-left mb-1 flex w-full flex-col gap-1">
        <span className="flex items-baseline gap-3">
          <span className="font-mono text-xs font-medium tracking-[0.18em] text-primary">
            {String(n).padStart(2, '0')}
          </span>
          <span className="text-lg font-semibold text-fg">{title}</span>
        </span>
        <span className="text-sm text-muted">{lead}</span>
      </legend>
      {children}
    </fieldset>
  )
}

/** Radio group with a visible label, hint and error, announced as one required choice. */
function ChoiceGroup({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}) {
  const id = useId()
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ')
  return (
    <div className="flex flex-col gap-2">
      <p id={`${id}-label`} className="text-sm font-medium text-fg">
        {label}
        {required ? <span aria-hidden> *</span> : null}
      </p>
      {hint ? (
        <p id={`${id}-hint`} className="-mt-1 text-xs text-subtle">
          {hint}
        </p>
      ) : null}
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy || undefined}
        aria-required={required || undefined}
        aria-invalid={Boolean(error)}
      >
        {children}
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

function ChoiceCard({ children, compact }: { children: ReactNode; compact?: boolean }) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-xl border border-line-strong bg-surface text-sm transition-colors',
        'hover:border-primary/60 has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-primary',
        compact ? 'items-center px-3.5 py-2.5' : 'px-4 py-3',
      )}
    >
      {children}
    </label>
  )
}

function ImpactOption({ level, label }: { level: ImpactLevel; label: string }) {
  const [title, detail] = label.split(' — ')
  return (
    <ChoiceCard>
      <input
        type="radio"
        name="impact"
        value={level}
        className="mt-0.5 size-4 shrink-0 accent-primary"
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex items-center gap-2 font-medium text-fg">
          <span className={cn('size-2 shrink-0 rounded-full', impactTone[level])} aria-hidden />
          {title}
        </span>
        {detail ? <span className="text-xs text-subtle">{detail}</span> : null}
      </span>
    </ChoiceCard>
  )
}

/** Confirmation with the tracking ID; focused so screen readers announce it. */
function IncidentSuccess({
  report,
  onAgain,
}: {
  report: NonNullable<IncidentFormState['report']>
  onAgain: () => void
}) {
  const t = useTranslations('incident')
  const common = useTranslations('common')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'start' })
    ref.current?.focus({ preventScroll: true })
  }, [])
  const update = report.kind === 'update'

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="flex scroll-mt-24 flex-col gap-6 rounded-2xl border border-success/40 bg-success/10 p-5 outline-none sm:p-8"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-success" aria-hidden />
        <h3 className="text-xl font-semibold text-fg sm:text-2xl">
          {update ? t('successUpdateTitle') : t('successTitle')}
        </h3>
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">
          {t('trackingId')}
        </p>
        <p className="flex flex-wrap items-center gap-3">
          <span
            data-tracking-id
            className="font-mono text-2xl font-semibold tracking-[0.12em] text-fg sm:text-3xl"
          >
            {report.trackingId}
          </span>
          <CopyButton
            text={report.trackingId}
            label={common('copy')}
            copiedLabel={common('copied')}
          />
        </p>
      </div>

      <p className="text-sm leading-relaxed text-muted">
        {update
          ? t('successUpdateBody', { id: report.trackingId })
          : t('successBody', { email: report.email })}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {report.accessUrl ? (
          <a href={report.accessUrl} className={buttonVariants()}>
            {t('viewReport')}
            <ArrowUpRight aria-hidden />
          </a>
        ) : null}
        <a
          href={`?update=${encodeURIComponent(report.trackingId)}#incident-form`}
          className={buttonVariants({ variant: 'secondary' })}
        >
          {t('addUpdate')}
        </a>
      </div>

      <div className="flex flex-col gap-3 border-t border-success/30 pt-5">
        <h4 className="font-semibold text-fg">{t('nextTitle')}</h4>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-muted marker:font-mono marker:text-subtle">
          <li>{t('next1')}</li>
          <li>{t('next2')}</li>
          <li>{t('next3')}</li>
        </ol>
      </div>

      <button
        type="button"
        onClick={onAgain}
        className="inline-flex items-center gap-2 self-start text-sm text-primary underline-offset-4 hover:underline"
      >
        <RotateCcw className="size-3.5" aria-hidden />
        {t('another')}
      </button>
    </div>
  )
}
