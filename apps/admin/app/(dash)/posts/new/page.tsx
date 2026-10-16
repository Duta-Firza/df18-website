import { can } from '@df18/auth/permissions'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { PostEditor } from '@/components/posts/post-editor'
import { postFormSchema, postFormValue } from '@/components/posts/post-form'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'

export const metadata: Metadata = { title: 'Artikel baru' }

export default async function NewPostPage() {
  const staff = await requireStaff({ content: ['write'] })
  return (
    <>
      <PageHeader
        back={
          <Link
            href="/posts"
            className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg"
          >
            <ArrowLeft className="size-4" aria-hidden /> Artikel
          </Link>
        }
        title="Artikel baru"
        description="Slug dibuat otomatis dari judul bahasa Indonesia — ubah bila perlu sebelum menerbitkan."
      />
      <PostEditor
        id={null}
        initial={postFormValue(null)}
        state="draft"
        publishedAt={null}
        schema={postFormSchema()}
        publicUrl={null}
        perms={{ write: true, publish: can(staff.role, { content: ['publish'] }), remove: false }}
      />
    </>
  )
}
