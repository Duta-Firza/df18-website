import { can } from '@df18/auth/permissions'
import { getPostAdmin } from '@df18/db/admin'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { postPublicPath, postPublicUrl } from '@/components/pages/public-urls'
import { PostEditor } from '@/components/posts/post-editor'
import { postFormSchema, postFormValue } from '@/components/posts/post-form'
import { postState } from '@/components/posts/post-status'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { formatDateTime, idText } from '@/lib/format'

type StoredPost = Record<string, unknown> & {
  id: string
  slug: string
  publishedAt?: string | null
  updatedAt?: string
}

const loadPost = async (id: string) =>
  (await getPostAdmin(id).catch(() => null)) as StoredPost | null

export async function generateMetadata(props: PageProps<'/posts/[id]'>): Promise<Metadata> {
  const post = await loadPost((await props.params).id)
  return { title: post ? `Ubah: ${idText(post.title)}` : 'Artikel' }
}

export default async function EditPostPage(props: PageProps<'/posts/[id]'>) {
  const staff = await requireStaff({ content: ['read'] })
  const { id } = await props.params
  const post = await loadPost(id)
  if (!post) notFound()
  const updatedBy = (post.updatedBy as { email?: string } | undefined)?.email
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
        title={idText(post.title) || post.slug}
        description={
          <>
            <span className="font-mono">{postPublicPath(post.slug)}</span> · Diubah{' '}
            {formatDateTime(post.updatedAt)}
            {updatedBy ? ` oleh ${updatedBy}` : ''}
          </>
        }
      />
      <PostEditor
        id={post.id}
        initial={JSON.parse(JSON.stringify(postFormValue(post)))}
        state={postState(post)}
        publishedAt={post.publishedAt ?? null}
        schema={postFormSchema()}
        publicUrl={postPublicUrl(post.slug)}
        perms={{
          write: can(staff.role, { content: ['write'] }),
          publish: can(staff.role, { content: ['publish'] }),
          remove: can(staff.role, { content: ['delete'] }),
        }}
      />
    </>
  )
}
