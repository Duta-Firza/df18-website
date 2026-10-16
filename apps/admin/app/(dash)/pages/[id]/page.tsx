import { can } from '@df18/auth/permissions'
import { blockSchemas, pageSchema, type BlockType } from '@df18/content/blocks'
import { getServices } from '@df18/db'
import { getPageAdmin } from '@df18/db/admin'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import type { JsonSchema } from '@/components/form/json-schema'
import { formSchema } from '@/components/pages/form-schema'
import { PageEditor, type EditorPage } from '@/components/pages/page-editor'
import { pagePublicPath, pagePublicUrl } from '@/components/pages/public-urls'
import { PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { idText } from '@/lib/format'

export async function generateMetadata(props: PageProps<'/pages/[id]'>): Promise<Metadata> {
  const { id } = await props.params
  const page = await getPageAdmin(id).catch(() => null)
  return { title: page ? `Ubah: ${idText(page.editing.title)}` : 'Halaman' }
}

const metaSchema = formSchema(
  z.object({ title: pageSchema.shape.title, seo: pageSchema.shape.seo }),
)
const blockFormSchemas = Object.fromEntries(
  (Object.keys(blockSchemas) as BlockType[]).map((type) => [type, formSchema(blockSchemas[type])]),
) as Record<BlockType, JsonSchema>

export default async function EditPagePage(props: PageProps<'/pages/[id]'>) {
  const staff = await requireStaff({ content: ['read'] })
  const { id } = await props.params
  const page = await getPageAdmin(id).catch(() => null)
  if (!page) notFound()
  const services = (await getServices()).map((s) => ({
    pillar: s.pillar,
    slug: s.slug,
    label: `${idText(s.name)} (${s.pillar})`,
  }))
  const editorPage: EditorPage = {
    id: page.id,
    site: page.site,
    slug: page.slug,
    status: page.status,
    hasDraft: page.hasDraft,
    publishAt: page.publishAt,
    publishedAt: page.publishedAt,
    updatedAt: page.updatedAt,
    editing: JSON.parse(JSON.stringify(page.editing)),
  }

  return (
    <>
      <PageHeader
        back={
          <Link
            href="/pages"
            className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg"
          >
            <ArrowLeft className="size-4" aria-hidden /> Halaman
          </Link>
        }
        title={idText(page.editing.title) || page.slug}
        description={
          <>
            {page.site === 'csirt' ? 'DF18-CSIRT' : 'Situs utama'} ·{' '}
            <span className="font-mono">{pagePublicPath(page.site, page.slug)}</span>
          </>
        }
      />
      <PageEditor
        page={editorPage}
        publicUrl={pagePublicUrl(page.site, page.slug)}
        metaSchema={metaSchema}
        blockSchemas={blockFormSchemas}
        services={services}
        perms={{
          write: can(staff.role, { content: ['write'] }),
          publish: can(staff.role, { content: ['publish'] }),
          remove: can(staff.role, { content: ['delete'] }),
        }}
      />
    </>
  )
}
