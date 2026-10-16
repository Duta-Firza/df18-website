/** URL slug from a title: lowercase ASCII words joined by hyphens, cut at a word boundary (~80 chars). */
export function slugify(input: string, max = 80): string {
  const slug = input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (slug.length <= max) return slug
  const cut = slug.slice(0, max + 1)
  const at = cut.lastIndexOf('-')
  return (at > 20 ? cut.slice(0, at) : cut.slice(0, max)).replace(/-+$/, '')
}
