'use client'

import type { RichDoc } from '@df18/content'
import { cn } from '@df18/ui/lib/cn'
import { ArrowDown, ArrowUp, ChevronDown, Copy, Plus, Trash2 } from 'lucide-react'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { MediaPickerButton } from '@/components/media/media-picker'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/field'
import { Tabs } from '@/components/ui/tabs'
import { IconPreview } from './icon-preview'
import { concrete, createDefault, isLocalized, isRichDoc, type JsonSchema } from './json-schema'
import { enumLabels, fieldLabel, longTextKeys } from './labels'
import { RichTextEditor } from './rich-text-editor'

export type FormContext = {
  /** Options for `{ pillar, slug }` service references. */
  services?: { pillar: string; slug: string; label: string }[]
  /** Field errors keyed by dotted path (e.g. `items.0.title.id`). */
  errors?: Record<string, string>
}

const Ctx = createContext<FormContext>({})

type Path = (string | number)[]
const join = (path: Path) => path.join('.')

/**
 * Renders an editable form for any JSON Schema produced from our zod schemas, with special widgets for
 * localized text (ID/EN tabs), rich text, icons, media and service references.
 */
export function SchemaForm({
  schema,
  value,
  onChange,
  context = {},
  omit = [],
}: {
  schema: JsonSchema
  value: Record<string, unknown>
  onChange: (value: Record<string, unknown>) => void
  context?: FormContext
  omit?: string[]
}) {
  return (
    <Ctx value={context}>
      <ObjectFields schema={concrete(schema)} value={value ?? {}} onChange={onChange} path={[]} omit={omit} />
    </Ctx>
  )
}

function ObjectFields({
  schema,
  value,
  onChange,
  path,
  omit = [],
}: {
  schema: JsonSchema
  value: Record<string, unknown>
  onChange: (v: Record<string, unknown>) => void
  path: Path
  omit?: string[]
}) {
  const entries = Object.entries(schema.properties ?? {}).filter(([k]) => !omit.includes(k))
  return (
    <div className="flex flex-col gap-5">
      {entries.map(([key, prop]) => (
        <SchemaField
          key={key}
          name={key}
          schema={prop}
          required={schema.required?.includes(key) ?? false}
          value={value?.[key]}
          path={[...path, key]}
          onChange={(v) => {
            const next = { ...value }
            if (v === undefined) delete next[key]
            else next[key] = v
            onChange(next)
          }}
        />
      ))}
    </div>
  )
}

function SchemaField({
  name,
  schema: raw,
  value,
  onChange,
  required,
  path,
}: {
  name: string
  schema: JsonSchema
  value: unknown
  onChange: (v: unknown) => void
  required: boolean
  path: Path
}) {
  const ctx = useContext(Ctx)
  const schema = concrete(raw)
  const label = fieldLabel(name)
  const error = ctx.errors?.[join(path)]
  const id = `f-${join(path)}`

  // Optional object/localized value that is currently unset → offer to add it.
  if (!required && value === undefined && (schema.type === 'object' || isLocalized(schema))) {
    return (
      <Field label={label}>
        <button type="button" onClick={() => onChange(createDefault(schema))} className="inline-flex items-center gap-1.5 self-start text-sm text-primary">
          <Plus className="size-4" aria-hidden /> Tambahkan {label.toLowerCase()}
        </button>
      </Field>
    )
  }

  if (isLocalized(schema)) {
    return (
      <LocalizedField
        label={label}
        name={name}
        rich={isRichDoc(concrete(schema.properties!.id!))}
        value={(value as { id: unknown; en?: unknown }) ?? createDefault(schema)}
        onChange={onChange}
        required={required}
        error={error ?? ctx.errors?.[`${join(path)}.id`]}
        removable={!required}
      />
    )
  }

  if (isRichDoc(schema)) {
    return (
      <Field label={label} error={error}>
        <RichTextEditor value={value as RichDoc} onChange={onChange} />
      </Field>
    )
  }

  // { pillar, slug } references → one select over all services.
  if (schema.type === 'object' && schema.properties?.pillar && schema.properties?.slug && ctx.services && Object.keys(schema.properties).length === 2) {
    const v = value as { pillar?: string; slug?: string } | undefined
    return (
      <Field label={label} error={error}>
        <Select
          value={v ? `${v.pillar}/${v.slug}` : ''}
          onChange={(e) => {
            const [pillar, slug] = e.target.value.split('/')
            onChange({ pillar, slug })
          }}
        >
          {ctx.services.map((s) => (
            <option key={`${s.pillar}/${s.slug}`} value={`${s.pillar}/${s.slug}`}>
              {s.label}
            </option>
          ))}
        </Select>
      </Field>
    )
  }

  if (schema.type === 'object') {
    return (
      <fieldset className="flex flex-col gap-4 rounded-xl border border-line p-4">
        <legend className="px-1 text-sm font-semibold text-fg">{label}</legend>
        <ObjectFields schema={schema} value={(value as Record<string, unknown>) ?? {}} onChange={onChange} path={path} />
        {!required ? (
          <button type="button" onClick={() => onChange(undefined)} className="self-start text-xs text-danger">
            Hapus {label.toLowerCase()}
          </button>
        ) : null}
      </fieldset>
    )
  }

  if (schema.type === 'array') {
    return <ArrayField label={label} name={name} schema={schema} value={(value as unknown[]) ?? []} onChange={onChange} path={path} error={error} />
  }

  if (schema.enum) {
    const isIcon = name === 'icon'
    return (
      <Field label={label} error={error} htmlFor={id} required={required}>
        <div className="flex items-center gap-2">
          {isIcon ? <IconPreview name={String(value ?? '')} /> : null}
          <Select id={id} value={String(value ?? '')} onChange={(e) => onChange(typeof schema.enum![0] === 'number' ? Number(e.target.value) : e.target.value)}>
            {!required ? <option value="">—</option> : null}
            {schema.enum.map((opt) => (
              <option key={String(opt)} value={String(opt)}>
                {enumLabels[String(opt)] ?? String(opt)}
              </option>
            ))}
          </Select>
        </div>
      </Field>
    )
  }

  if (schema.type === 'boolean') {
    return <Checkbox label={label} checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
  }

  if (schema.type === 'number' || schema.type === 'integer') {
    return (
      <Field label={label} error={error} htmlFor={id} required={required}>
        <Input
          id={id}
          type="number"
          value={value === undefined || value === null ? '' : String(value)}
          min={schema.minimum !== undefined && schema.minimum > -1e9 ? schema.minimum : undefined}
          max={schema.maximum !== undefined && schema.maximum < 1e9 ? schema.maximum : undefined}
          step={schema.type === 'integer' ? 1 : 'any'}
          onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
          className="max-w-40"
        />
      </Field>
    )
  }

  // Strings
  const str = typeof value === 'string' ? value : ''
  const isMedia = name === 'logo' || name === 'src'
  const isLong = longTextKeys.has(name) || name === 'pgpPublicKey'
  const hint =
    name === 'href' || name === 'path'
      ? 'Path internal (mis. /contact, /csirt/rfc2350) atau URL lengkap (https://…, mailto:, tel:)'
      : name === 'slug'
        ? 'Huruf kecil, angka, dan tanda hubung — menjadi bagian URL.'
        : undefined
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id} required={required}>
      {isLong ? (
        <Textarea id={id} value={str} onChange={(e) => onChange(e.target.value || (required ? '' : undefined))} rows={name === 'pgpPublicKey' ? 10 : 3} className={name === 'pgpPublicKey' ? 'font-mono text-xs' : undefined} />
      ) : (
        <div className="flex gap-2">
          <Input
            id={id}
            value={schema.format === 'date-time' ? str.slice(0, 16) : str}
            type={schema.format === 'date-time' ? 'datetime-local' : schema.format === 'email' ? 'email' : schema.format === 'uri' ? 'url' : 'text'}
            onChange={(e) => {
              const v = schema.format === 'date-time' && e.target.value ? new Date(e.target.value).toISOString() : e.target.value
              onChange(v || (required ? '' : undefined))
            }}
          />
          {isMedia ? <MediaPickerButton accept="image" onSelect={(m) => onChange(m.url)} /> : null}
        </div>
      )}
    </Field>
  )
}

function LocalizedField({
  label,
  name,
  rich,
  value,
  onChange,
  required,
  error,
  removable,
}: {
  label: string
  name: string
  rich: boolean
  value: { id: unknown; en?: unknown }
  onChange: (v: unknown) => void
  required: boolean
  error?: string
  removable: boolean
}) {
  const [lang, setLang] = useState<'id' | 'en'>('id')
  const current = value?.[lang]
  const missingEn = !value?.en || (typeof value.en === 'string' && !value.en.trim()) || (rich && !(value.en as RichDoc)?.content?.length)
  const set = (v: unknown) => onChange({ ...value, [lang]: v })
  const multiline = longTextKeys.has(name)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-fg">
          {label}
          {required ? <span className="text-danger"> *</span> : null}
        </span>
        <div className="flex items-center gap-2">
          {lang === 'en' ? (
            <button type="button" onClick={() => onChange({ ...value, en: structuredClone(value.id) })} className="inline-flex items-center gap-1 text-xs text-muted hover:text-fg">
              <Copy className="size-3" aria-hidden /> Salin dari ID
            </button>
          ) : null}
          <Tabs
            value={lang}
            onChange={setLang}
            items={[
              { value: 'id', label: 'ID' },
              { value: 'en', label: <span className={cn(missingEn && 'text-power')}>EN{missingEn ? ' •' : ''}</span> },
            ]}
          />
        </div>
      </div>
      {rich ? (
        <RichTextEditor key={lang} value={(current as RichDoc) ?? { type: 'doc', content: [] }} onChange={set} />
      ) : multiline ? (
        <Textarea aria-label={`${label} (${lang.toUpperCase()})`} value={String(current ?? '')} onChange={(e) => set(e.target.value)} rows={3} />
      ) : (
        <Input aria-label={`${label} (${lang.toUpperCase()})`} value={String(current ?? '')} onChange={(e) => set(e.target.value)} />
      )}
      {lang === 'en' && missingEn ? <p className="text-xs text-power">Belum diterjemahkan — situs akan menampilkan versi Indonesia.</p> : null}
      {error ? <p className="text-xs text-danger">{error}</p> : null}
      {removable ? (
        <button type="button" onClick={() => onChange(undefined)} className="self-start text-xs text-danger">
          Hapus {label.toLowerCase()}
        </button>
      ) : null}
    </div>
  )
}

function itemTitle(item: unknown, index: number): ReactNode {
  if (item && typeof item === 'object') {
    const o = item as Record<string, unknown>
    for (const key of ['title', 'name', 'label', 'question', 'value']) {
      const v = o[key]
      if (typeof v === 'string' && v) return v
      if (v && typeof v === 'object' && 'id' in v && (v as { id: unknown }).id) return String((v as { id: unknown }).id)
    }
    if (typeof o.pillar === 'string') return `${o.pillar} / ${o.slug}`
  }
  if (typeof item === 'string' && item) return item
  if (item && typeof item === 'object' && 'id' in item) return String((item as { id: unknown }).id || `Item ${index + 1}`)
  return `Item ${index + 1}`
}

function ArrayField({
  label,
  name,
  schema,
  value,
  onChange,
  path,
  error,
}: {
  label: string
  name: string
  schema: JsonSchema
  value: unknown[]
  onChange: (v: unknown[]) => void
  path: Path
  error?: string
}) {
  const itemSchema = concrete(schema.items ?? { type: 'string' })
  const simple = itemSchema.type === 'string' && !itemSchema.enum
  const [open, setOpen] = useState<number | null>(null)
  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return
    const next = [...value]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onChange(next)
  }
  const update = (i: number, v: unknown) => onChange(value.map((x, j) => (j === i ? v : x)))
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i))

  // Arrays of enum strings (e.g. sites) → checkboxes.
  if (itemSchema.enum) {
    return (
      <Field label={label} error={error}>
        <div className="flex flex-wrap gap-4">
          {itemSchema.enum.map((opt) => (
            <Checkbox
              key={String(opt)}
              label={enumLabels[String(opt)] ?? String(opt)}
              checked={value.includes(opt)}
              onChange={(e) => onChange(e.target.checked ? [...value, opt] : value.filter((v) => v !== opt))}
            />
          ))}
        </div>
      </Field>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-fg">{label}</span>
        <span className="font-mono text-xs text-subtle">{value.length} item</span>
      </div>
      <ol className="flex flex-col gap-2">
        {value.map((item, i) => (
          <li key={i} className="rounded-xl border border-line bg-bg/40">
            {simple ? (
              <div className="flex items-center gap-2 p-2">
                <Input value={String(item ?? '')} onChange={(e) => update(i, e.target.value)} aria-label={`${label} ${i + 1}`} />
                <ItemButtons onUp={() => move(i, i - 1)} onDown={() => move(i, i + 1)} onRemove={() => remove(i)} />
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 px-3 py-2">
                  <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex flex-1 items-center gap-2 text-left text-sm" aria-expanded={open === i}>
                    <ChevronDown className={cn('size-4 shrink-0 text-subtle transition-transform', open === i && 'rotate-180')} aria-hidden />
                    <span className="font-mono text-xs text-subtle">{String(i + 1).padStart(2, '0')}</span>
                    <span className="line-clamp-1 text-fg">{itemTitle(item, i)}</span>
                  </button>
                  <ItemButtons onUp={() => move(i, i - 1)} onDown={() => move(i, i + 1)} onRemove={() => remove(i)} />
                </div>
                {open === i ? (
                  <div className="border-t border-line p-4">
                    {itemSchema.type === 'object' && !isLocalized(itemSchema) ? (
                      <ObjectFields schema={itemSchema} value={(item as Record<string, unknown>) ?? {}} onChange={(v) => update(i, v)} path={[...path, i]} />
                    ) : (
                      <SchemaField name={name} schema={itemSchema} value={item} onChange={(v) => update(i, v)} required path={[...path, i]} />
                    )}
                  </div>
                ) : null}
              </>
            )}
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={() => {
          onChange([...value, createDefault(itemSchema)])
          setOpen(value.length)
        }}
        className="inline-flex items-center gap-1.5 self-start rounded-lg border border-dashed border-line-strong px-3 py-1.5 text-sm text-muted hover:border-primary hover:text-fg"
      >
        <Plus className="size-4" aria-hidden /> Tambah {label.toLowerCase()}
      </button>
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  )
}

function ItemButtons({ onUp, onDown, onRemove }: { onUp: () => void; onDown: () => void; onRemove: () => void }) {
  const cls = 'inline-flex size-7 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg'
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" onClick={onUp} className={cls} aria-label="Naikkan">
        <ArrowUp className="size-3.5" />
      </button>
      <button type="button" onClick={onDown} className={cls} aria-label="Turunkan">
        <ArrowDown className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={() => window.confirm('Hapus item ini?') && onRemove()}
        className={cn(cls, 'hover:text-danger')}
        aria-label="Hapus"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  )
}
