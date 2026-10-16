/**
 * Draft-mode preview helpers. Only same-site absolute paths are allowed as redirect targets
 * (no `//host`, backslashes or control characters), so preview links cannot become open redirects.
 */
export function safeRedirectPath(path: string | null | undefined): string | null {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return null
  for (const char of path) {
    const code = char.charCodeAt(0)
    if (char === '\\' || code < 0x20 || code === 0x7f) return null
  }
  return path
}
