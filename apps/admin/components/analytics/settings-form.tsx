'use client'

import { Button } from '@df18/ui/components/button'
import { Info, Loader2, Plus, Save, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox, Field, Input } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { saveAnalyticsSettingsAction } from '@/lib/actions/analytics'

/** Mirrors `AnalyticsSettings` from `@df18/analytics/settings` (server-only: it pulls in zod). */
type Settings = { enabled: boolean; honorGpc: boolean; excludedIps: string[]; retentionDays: number }
type Value = { enabled: boolean; honorGpc: boolean; excludedIps: string[]; retentionDays: string }

const MAX_IPS = 100
const POLICY_DAYS = 90

export function AnalyticsSettingsForm({
  initial,
  myIp,
}: {
  initial: Settings
  myIp: string
}) {
  const [value, setValue] = useState<Value>(() => ({ ...initial, retentionDays: String(initial.retentionDays) }))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [dirty, setDirty] = useState(false)
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()

  const set = <K extends keyof Value>(k: K, v: Value[K]) => {
    setValue((x) => ({ ...x, [k]: v }))
    setDirty(true)
    // Row errors are keyed by index, so any change to a field drops its (now stale) messages.
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([path]) => path !== k && !path.startsWith(`${k}.`))))
  }
  const setIp = (i: number, ip: string) => set('excludedIps', value.excludedIps.map((x, j) => (j === i ? ip : x)))
  const knownIp = myIp && myIp !== 'unknown'
  const hasMyIp = knownIp && value.excludedIps.some((x) => x.trim() === myIp)

  const save = () =>
    start(async () => {
      // Drop empty rows first so error indexes match what is on screen.
      const cleaned: Value = { ...value, excludedIps: value.excludedIps.map((s) => s.trim()).filter(Boolean) }
      setValue(cleaned)
      const res = await saveAnalyticsSettingsAction({
        enabled: cleaned.enabled,
        honorGpc: cleaned.honorGpc,
        excludedIps: cleaned.excludedIps,
        retentionDays: cleaned.retentionDays.trim() === '' ? Number.NaN : Number(cleaned.retentionDays),
      })
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {})
        return toast(res.error, 'error')
      }
      setErrors({})
      setDirty(false)
      toast(res.message ?? 'Pengaturan analitik disimpan.', 'success')
      router.refresh()
    })

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
    >
      <Card>
        <CardHeader title="Pencatatan" />
        <div className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-1">
            <Checkbox label="Aktifkan analitik" checked={value.enabled} onChange={(e) => set('enabled', e.target.checked)} />
            <p className="pl-6 text-xs text-subtle">
              Saat nonaktif, beacon tetap dijawab tetapi tidak ada kunjungan yang dicatat. Data dan ringkasan yang sudah ada tetap tersimpan. Perubahan berlaku di situs publik dalam
              ±1 menit.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <Checkbox label="Hormati Global Privacy Control (GPC)" checked={value.honorGpc} onChange={(e) => set('honorGpc', e.target.checked)} />
            <p className="pl-6 text-xs text-subtle">
              Pengunjung yang browsernya mengirim sinyal GPC (<code className="font-mono">Sec-GPC: 1</code>) tidak dicatat sama sekali. Kebijakan Privasi menjanjikan ini, jadi
              biarkan aktif kecuali kebijakannya diubah.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="IP yang dikecualikan"
          description="Kunjungan dari alamat ini (mis. kantor atau tim internal) tidak dihitung. Alamat IPv4/IPv6 atau rentang CIDR, maksimal 100."
        />
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2.5 text-xs text-muted">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Info className="size-3.5 shrink-0 text-primary" aria-hidden />
              IP Anda saat ini menurut server: <code className="font-mono text-fg">{myIp || 'unknown'}</code>
              {knownIp ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="ml-auto h-7 px-2.5 text-xs"
                  disabled={Boolean(hasMyIp) || value.excludedIps.length >= MAX_IPS}
                  onClick={() => set('excludedIps', [...value.excludedIps.filter((x) => x.trim()), myIp])}
                >
                  <Plus aria-hidden /> {hasMyIp ? 'Sudah ada di daftar' : 'Tambahkan IP saya'}
                </Button>
              ) : null}
            </p>
            {knownIp ? null : (
              <p>
                Secara lokal (tanpa reverse proxy) IP terbaca <code className="font-mono">unknown</code>. Di produksi set <code className="font-mono">TRUST_PROXY_HOPS</code> sesuai
                jumlah proxy (mis. 1 untuk Caddy/Nginx) agar IP asli terbaca, baik di sini maupun saat pencatatan kunjungan.
              </p>
            )}
          </div>
          {value.excludedIps.length ? (
            <ul className="flex flex-col gap-2" aria-label="Daftar IP yang dikecualikan">
              {value.excludedIps.map((ip, i) => {
                const error = errors[`excludedIps.${i}`]
                return (
                  <li key={i} className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Input
                        value={ip}
                        onChange={(e) => setIp(i, e.target.value)}
                        placeholder="203.0.113.7 atau 203.0.113.0/24"
                        aria-label={`IP atau CIDR ${i + 1}`}
                        aria-invalid={Boolean(error)}
                        autoComplete="off"
                        spellCheck={false}
                        className="font-mono sm:max-w-sm"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9 shrink-0"
                        aria-label={`Hapus ${ip || `baris ${i + 1}`}`}
                        onClick={() => set('excludedIps', value.excludedIps.filter((_, j) => j !== i))}
                      >
                        <X aria-hidden />
                      </Button>
                    </div>
                    {error ? <p className="text-xs text-danger">{error}</p> : null}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted">Belum ada IP yang dikecualikan.</p>
          )}
          {errors.excludedIps ? <p className="text-xs text-danger">{errors.excludedIps}</p> : null}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="self-start"
            onClick={() => set('excludedIps', [...value.excludedIps, ''])}
            disabled={value.excludedIps.length >= MAX_IPS}
          >
            <Plus aria-hidden /> Tambah IP / CIDR
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Masa simpan data mentah" />
        <div className="flex flex-col gap-4 p-5">
          <Field
            label="Simpan event mentah selama"
            htmlFor="retention-days"
            error={errors.retentionDays}
            hint="30–90 hari. Event yang lebih lama dihapus otomatis (job analitik tiap 5 menit; batas 90 hari dijaga TTL database)."
            className="sm:max-w-xs"
          >
            <div className="flex items-center gap-2">
              <Input
                id="retention-days"
                type="number"
                inputMode="numeric"
                min={30}
                max={90}
                step={1}
                value={value.retentionDays}
                onChange={(e) => set('retentionDays', e.target.value)}
                aria-invalid={Boolean(errors.retentionDays)}
                aria-describedby="retention-note"
                className="w-28"
              />
              <span className="text-sm text-muted">hari</span>
            </div>
          </Field>
          <div id="retention-note" className="flex flex-col gap-2 text-xs text-muted">
            <p>
              Ringkasan harian (angka agregat di Statistik Pengunjung) tetap disimpan dan tidak terpengaruh. Yang dihapus hanya event mentah, yang dibutuhkan untuk kartu Realtime
              dan untuk menghitung ulang ringkasan.
            </p>
            <p>
              Batas {POLICY_DAYS} hari sama dengan yang tertulis di Kebijakan Privasi (“paling lama {POLICY_DAYS} hari”). Masa simpan lebih panjang memerlukan perubahan
              kebijakan dan TTL koleksi oleh admin database.
            </p>
          </div>
        </div>
      </Card>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-bg/95 py-3 backdrop-blur">
        <p className="text-sm text-muted" aria-live="polite">
          {Object.keys(errors).length ? <span className="text-danger">Periksa isian yang ditandai.</span> : dirty ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan tersimpan.'}
        </p>
        <Button type="submit" disabled={pending || !dirty}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          Simpan pengaturan
        </Button>
      </div>
    </form>
  )
}
