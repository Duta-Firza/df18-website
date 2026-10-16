import { can } from '@df18/auth/permissions'
import { getInquiry, type InquiryStatus } from '@df18/db/admin'
import { buttonVariants } from '@df18/ui/components/button'
import { ArrowLeft, Mail, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { InquiryStatusControl } from '@/components/inbox/status-control'
import { statusLabel, statusTone } from '@/components/inbox/status'
import { Card, PageHeader, Pill } from '@/components/ui/card'
import { enumLabels } from '@/components/form/labels'
import { requireStaff } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Detail pesan' }

export default async function InquiryPage(props: PageProps<'/inbox/[id]'>) {
  const staff = await requireStaff({ inbox: ['read'] })
  const { id } = await props.params
  const q = await getInquiry(id).catch(() => null)
  if (!q) notFound()
  const status = q.status as InquiryStatus
  const rows = [
    ['Email', String(q.email)],
    ['Perusahaan', String(q.company ?? '—')],
    ['Telepon', String(q.phone ?? '—')],
    ['Topik', enumLabels[String(q.interest)] ?? (q.interest === 'general' ? 'Pertanyaan umum' : String(q.interest ?? '—'))],
    ['Bahasa', String(q.locale ?? 'id').toUpperCase()],
    ['Diterima', formatDateTime(q.createdAt as string)],
  ]
  const subject = encodeURIComponent(`Re: Pesan Anda kepada DF18`)
  return (
    <>
      <PageHeader
        back={
          <Link href="/inbox" className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
            <ArrowLeft className="size-4" aria-hidden /> Pesan Masuk
          </Link>
        }
        title={String(q.name)}
        description={<Pill tone={statusTone[status]}>{statusLabel[status]}</Pill>}
        actions={
          <>
            <a href={`mailto:${q.email}?subject=${subject}`} className={buttonVariants({ size: 'sm' })}>
              <Mail aria-hidden /> Balas via email
            </a>
            {q.phone ? (
              <a href={`tel:${String(q.phone).replace(/\s+/g, '')}`} className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
                <Phone aria-hidden /> Telepon
              </a>
            ) : null}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="p-6">
          <p className="font-mono text-xs tracking-[0.15em] text-subtle uppercase">Pesan</p>
          <p className="mt-3 whitespace-pre-wrap text-fg">{String(q.message)}</p>
        </Card>
        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <dl className="flex flex-col gap-3 text-sm">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-subtle">{k}</dt>
                  <dd className="break-words text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          {can(staff.role, { inbox: ['write'] }) ? <InquiryStatusControl id={q.id} status={status} /> : null}
        </div>
      </div>
    </>
  )
}
