import { describe, expect, it } from 'vitest'
import { assertPublicUrl, UnsafeUrlError } from './safe-fetch'

describe('assertPublicUrl', () => {
  it.each([
    'http://127.0.0.1/',
    'http://localhost:3000/',
    'http://10.0.0.5/feed',
    'http://192.168.1.1/',
    'http://169.254.169.254/latest/meta-data/',
    'http://[::1]/',
    'http://[::ffff:127.0.0.1]/',
    'file:///etc/passwd',
    'https://user:pass@example.com/',
  ])('blocks %s', async (url) => {
    await expect(assertPublicUrl(url)).rejects.toBeInstanceOf(UnsafeUrlError)
  })
  it('allows public addresses', async () => {
    await expect(assertPublicUrl('https://1.1.1.1/')).resolves.toBeInstanceOf(URL)
  })
})
