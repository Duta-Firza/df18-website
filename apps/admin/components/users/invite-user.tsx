'use client'

import { Button } from '@df18/ui/components/button'
import { Loader2, UserPlus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { Field, Input, Select } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { inviteUserAction } from '@/lib/actions/users'

export function InviteUserButton({ roles }: { roles: { value: string; label: string }[] }) {
  const [open, setOpen] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <UserPlus aria-hidden /> Undang pengguna
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Undang pengguna">
        <form
          id="invite-form"
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const form = new FormData(e.currentTarget)
            start(async () => {
              const res = await inviteUserAction(Object.fromEntries(form))
              if (!res.ok) {
                setErrors(res.fieldErrors ?? {})
                return toast(res.error, 'error')
              }
              toast(res.message ?? 'Undangan dikirim.')
              setOpen(false)
              setErrors({})
              router.refresh()
            })
          }}
        >
          <Field label="Nama" error={errors.name} htmlFor="invite-name" required>
            <Input id="invite-name" name="name" required />
          </Field>
          <Field label="Email" error={errors.email} htmlFor="invite-email" required>
            <Input id="invite-email" name="email" type="email" required />
          </Field>
          <Field label="Role" htmlFor="invite-role" hint="Editor: konten & media. Agent: tiket & pesan — tambahkan agen ke kategori di Support → Kategori Tiket agar tiketnya terlihat. Admin: semua kecuali Super Admin.">
            <Select id="invite-role" name="role" defaultValue="editor">
              {roles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </Field>
          <p className="text-xs text-subtle">Pengguna menerima email untuk mengatur kata sandi (berlaku 24 jam), lalu wajib mengaktifkan 2FA saat pertama masuk.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
              Kirim undangan
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  )
}
