'use client'

import { Button } from '@df18/ui/components/button'
import { Plus, X } from 'lucide-react'
import { Input } from '@/components/ui/field'

/**
 * Editable list of email addresses, one input per row. `errors` uses the server's field-error keys
 * (`<name>.<index>`), so a bad address is marked on its own row.
 */
export function EmailList({
  name,
  label,
  value,
  onChange,
  errors,
  max,
  placeholder = 'nama@df18.co.id',
  disabled,
}: {
  name: string
  label: string
  value: string[]
  onChange: (next: string[]) => void
  errors: Record<string, string>
  max: number
  placeholder?: string
  disabled?: boolean
}) {
  const set = (i: number, v: string) => onChange(value.map((x, j) => (j === i ? v : x)))
  return (
    <div className="flex flex-col gap-2">
      {value.length ? (
        <ul className="flex flex-col gap-2" aria-label={label}>
          {value.map((email, i) => {
            const error = errors[`${name}.${i}`]
            return (
              <li key={i} className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => set(i, e.target.value)}
                    placeholder={placeholder}
                    aria-label={`${label} ${i + 1}`}
                    aria-invalid={Boolean(error)}
                    disabled={disabled}
                    autoComplete="off"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9 shrink-0"
                    aria-label={`Hapus ${email || `email ${i + 1}`}`}
                    onClick={() => onChange(value.filter((_, j) => j !== i))}
                    disabled={disabled}
                  >
                    <X aria-hidden />
                  </Button>
                </div>
                {error ? <p className="text-xs text-danger">{error}</p> : null}
              </li>
            )
          })}
        </ul>
      ) : null}
      {errors[name] ? <p className="text-xs text-danger">{errors[name]}</p> : null}
      <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => onChange([...value, ''])} disabled={disabled || value.length >= max}>
        <Plus aria-hidden /> Tambah email
      </Button>
    </div>
  )
}
