import type { Locale } from '@df18/content'
import type { BlockData, BlockType } from '@df18/content/blocks'
import type { SiteContext } from '@/lib/site-context'

export type BlockProps<T extends BlockType> = {
  data: BlockData<T>
  locale: Locale
  ctx: SiteContext
  link: (path: string) => string
}
