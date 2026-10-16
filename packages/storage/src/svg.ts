/**
 * Strict allow-check for uploaded SVG files. SVGs are served from our own origins, so anything that
 * can run script or pull in external resources is refused outright (no attempt to "clean" files):
 *   - must be UTF-8, well-formed tags (balanced, quoted attributes) with a single <svg> root;
 *   - no <script>, <foreignObject>, <iframe>/<embed>/<object>, <handler>/<listener>, audio/video;
 *   - no on* event attributes, no `javascript:` anywhere (also when entity-encoded);
 *   - href / xlink:href only to `#fragment` or `data:image/{png,jpeg,gif,webp,avif}`;
 *   - no DOCTYPE internal subset / entities, no processing instructions (xml-stylesheet),
 *     no CSS @import or url() to anything but `#…` / raster data URIs.
 * Reasons are Indonesian because they are shown to admin users.
 */
export type SvgCheck = { ok: true } | { ok: false; reason: string }

const BLOCKED_ELEMENTS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'embed',
  'object',
  'handler',
  'listener',
  'audio',
  'video',
  'animation',
  'discard',
  'base',
  'meta',
  'link',
])

const SAFE_DATA_URI = /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=\s]*$/i

const decodeEntities = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => safeChar(parseInt(hex, 16)))
    .replace(/&#(\d+);?/g, (_, dec: string) => safeChar(parseInt(dec, 10)))
    .replace(
      /&(?:colon|tab|newline);/gi,
      (m) => ({ '&colon;': ':', '&tab;': '\t', '&newline;': '\n' })[m.toLowerCase()] ?? '',
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

function safeChar(code: number) {
  try {
    return String.fromCodePoint(code)
  } catch {
    return ''
  }
}

/** Remove whitespace/control characters browsers ignore inside URL schemes (`java\tscript:`). */
// eslint-disable-next-line no-control-regex -- stripping control characters is the point
const squash = (s: string) => s.replace(/[\u0000-\u0020\u007f-\u009f]+/g, '').toLowerCase()

const fail = (reason: string): SvgCheck => ({ ok: false, reason })

const TOKEN =
  /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[^\s=>/"'<]+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>/y
const ATTRIBUTE = /([^\s=>/"'<]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g

export function checkSvg(input: Buffer | Uint8Array | string): SvgCheck {
  let text: string
  if (typeof input === 'string') text = input
  else {
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(input)
    } catch {
      return fail('file bukan teks UTF-8 yang valid.')
    }
  }
  text = text.replace(/^\uFEFF/, '')
  if (text.includes('\u0000')) return fail('file berisi karakter biner.')

  // Prolog: optional XML declaration, comments and a DOCTYPE without internal subset.
  const prolog =
    /^\s*(?:<\?xml\s[^?]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE\s+svg\b[^[>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*/i
  const body = text.slice(prolog.exec(text)?.[0].length ?? 0)
  if (!/^<svg[\s>/]/i.test(body))
    return fail('bukan dokumen SVG yang valid (tidak diawali elemen <svg>).')
  if (/<!DOCTYPE|<!ENTITY/i.test(body)) return fail('DOCTYPE/ENTITY tidak diizinkan.')
  if (/<\?/.test(body)) return fail('processing instruction (mis. xml-stylesheet) tidak diizinkan.')

  const decoded = decodeEntities(text)
  if (/<script/i.test(text) || /<script/i.test(decoded)) return fail('berisi <script>.')
  if (/<(?:\w+:)?foreignObject/i.test(text) || /<(?:\w+:)?foreignObject/i.test(decoded))
    return fail('berisi <foreignObject>.')
  if (squash(decoded).includes('javascript:') || squash(text).includes('javascript:'))
    return fail('berisi tautan javascript:.')
  if (/@import|-moz-binding|behavior\s*:|expression\s*\(/i.test(decoded))
    return fail('berisi CSS yang memuat sumber eksternal.')
  for (const match of decoded.matchAll(/url\(\s*(['"]?)([^'")]*)\1\s*\)/gi)) {
    const target = squash(match[2] ?? '')
    if (!target.startsWith('#') && !SAFE_DATA_URI.test(target))
      return fail('berisi url() ke sumber eksternal.')
  }

  // Walk every tag: balanced, quoted attributes, allowed elements and attributes.
  const stack: string[] = []
  let roots = 0
  let pos = 0
  while (pos < body.length) {
    const lt = body.indexOf('<', pos)
    if (lt === -1) {
      if (body.slice(pos).trim()) return fail('ada teks di luar elemen <svg>.')
      break
    }
    if (!stack.length && body.slice(pos, lt).trim()) return fail('ada teks di luar elemen <svg>.')
    TOKEN.lastIndex = lt
    const m = TOKEN.exec(body)
    if (!m) return fail('struktur XML tidak valid.')
    pos = TOKEN.lastIndex
    const [, closing, rawName, attrs = '', selfClosing] = m
    if (!rawName) {
      if (m[0].startsWith('<![CDATA[') && !stack.length) return fail('struktur XML tidak valid.')
      continue // comment or CDATA (content already covered by the global checks)
    }
    const name = rawName.toLowerCase()
    const local = name.split(':').pop()!
    if (closing) {
      if (attrs.trim() || selfClosing) return fail('struktur XML tidak valid.')
      if (stack.pop() !== name) return fail(`tag penutup </${rawName}> tidak sesuai.`)
      continue
    }
    if (!stack.length) {
      if (local !== 'svg' || ++roots > 1)
        return fail('harus memiliki tepat satu elemen <svg> sebagai akar.')
    }
    if (BLOCKED_ELEMENTS.has(local)) return fail(`elemen <${rawName}> tidak diizinkan.`)
    for (const a of attrs.matchAll(ATTRIBUTE)) {
      const attr = a[1]!.toLowerCase()
      const attrLocal = attr.split(':').pop()!
      const value = decodeEntities(a[2] ?? a[3] ?? '')
      if (attrLocal.startsWith('on')) return fail(`atribut event ${a[1]} tidak diizinkan.`)
      if (attrLocal === 'href' || attrLocal === 'src' || attr === 'xml:base') {
        const v = value.trim()
        if (attr === 'xml:base' || !(v.startsWith('#') || SAFE_DATA_URI.test(v))) {
          return fail(
            `atribut ${a[1]} hanya boleh merujuk ke #id atau gambar data: (bukan tautan eksternal).`,
          )
        }
      }
      if (attrLocal === 'attributename' && /(^|:)href$/i.test(value.trim()))
        return fail('animasi atribut href tidak diizinkan.')
    }
    if (!selfClosing) stack.push(name)
  }
  if (stack.length) return fail('ada tag yang tidak ditutup.')
  if (!roots) return fail('bukan dokumen SVG yang valid.')
  return { ok: true }
}

/** Cheap sniff: does this text look like an SVG document (so we run the strict check)? */
export function looksLikeSvg(head: Buffer | Uint8Array): boolean {
  const s = Buffer.from(head.subarray(0, 1024))
    .toString('utf8')
    .replace(/^\uFEFF/, '')
  return /^\s*(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE\s+svg[\s\S]*?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>/]/i.test(
    s,
  )
}
