import { createServer, type Server } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { inspectAttachment } from './attachments'
import { scanBuffer } from './clamav'

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a0b80000000049454e44ae426082', 'hex')
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n')
const EXE = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(200, 1)])

describe('inspectAttachment', () => {
  it('accepts allowed types by content, whatever the name says', async () => {
    expect(await inspectAttachment(PNG, 'screenshot.jpg')).toMatchObject({ ok: true, mime: 'image/png', ext: 'png' })
    expect(await inspectAttachment(PDF, 'report.pdf')).toMatchObject({ ok: true, mime: 'application/pdf' })
    expect(await inspectAttachment(Buffer.from('2026-10-16 ERROR something\n'), 'app.log')).toMatchObject({ ok: true, kind: 'text' })
    expect(await inspectAttachment(Buffer.from('-----BEGIN PGP MESSAGE-----\n\nhQ\n-----END PGP MESSAGE-----\n'), 'evidence.asc')).toMatchObject({ ok: true, kind: 'pgp' })
    expect(await inspectAttachment(Buffer.from([0x85, 0x01, 0x0c, 0x03, 0xaa, 0xbb]), 'evidence.gpg')).toMatchObject({ ok: true, kind: 'pgp' })
  })

  it('rejects executables, disguised binaries and unknown files', async () => {
    expect(await inspectAttachment(EXE, 'invoice.pdf')).toMatchObject({ ok: false, code: 'type_not_allowed', detail: 'EXE' })
    expect(await inspectAttachment(Buffer.from([0, 1, 2, 3, 0, 0, 7]), 'notes.txt')).toMatchObject({ ok: false, code: 'unrecognized' })
    expect(await inspectAttachment(Buffer.from('hello'), 'script.sh')).toMatchObject({ ok: false, code: 'unrecognized' })
    expect(await inspectAttachment(Buffer.from('hello'), 'noext')).toMatchObject({ ok: false, code: 'type_not_allowed' })
    expect(await inspectAttachment(Buffer.from('plain text'), 'fake.gpg')).toMatchObject({ ok: false, code: 'unrecognized' })
    expect(await inspectAttachment(Buffer.alloc(0), 'empty.txt')).toMatchObject({ ok: false, code: 'empty' })
    expect(await inspectAttachment(Buffer.alloc(11 * 1024 * 1024, 0x41), 'big.txt')).toMatchObject({ ok: false, code: 'too_large' })
  })
})

describe('clamav INSTREAM', () => {
  let server: Server
  let port = 0
  beforeAll(async () => {
    // Minimal clamd: reads the chunked stream, flags payloads containing "EICAR".
    server = createServer((socket) => {
      let buf = Buffer.alloc(0)
      socket.on('data', (d) => {
        buf = Buffer.concat([buf, d])
        if (buf.subarray(-4).equals(Buffer.alloc(4))) {
          const body = buf.toString('latin1')
          socket.end(body.includes('EICAR') ? 'stream: Eicar-Test-Signature FOUND\0' : 'stream: OK\0')
        }
      })
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    port = (server.address() as { port: number }).port
  })
  afterAll(() => new Promise<void>((r) => server.close(() => r())))

  const config = () => ({ host: '127.0.0.1', port, timeoutMs: 2000 })

  it('reports clean and infected streams', async () => {
    expect(await scanBuffer(Buffer.from('hello world'), config())).toEqual({ status: 'clean' })
    expect(await scanBuffer(Buffer.from('X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD'), config())).toEqual({
      status: 'infected',
      signature: 'Eicar-Test-Signature',
    })
  })

  it('skips without config and fails closed when clamd is unreachable', async () => {
    expect(await scanBuffer(Buffer.from('x'), null)).toEqual({ status: 'skipped' })
    expect((await scanBuffer(Buffer.from('x'), { host: '127.0.0.1', port: 1, timeoutMs: 1000 })).status).toBe('error')
  })
})
