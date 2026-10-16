import { connect } from 'node:net'

/**
 * Optional virus scan through a clamd daemon (CLAMAV_HOST[:CLAMAV_PORT], default port 3310), using
 * the INSTREAM command. Without CLAMAV_HOST scanning is skipped. When it is configured, a scan that
 * can't complete rejects the upload (fail closed) — attachments are opened by staff.
 */
export type ScanResult =
  | { status: 'skipped' }
  | { status: 'clean' }
  | { status: 'infected'; signature: string }
  | { status: 'error'; error: string }

export function clamavConfig(env: NodeJS.ProcessEnv = process.env) {
  const host = env.CLAMAV_HOST?.trim()
  if (!host) return null
  return { host, port: Number(env.CLAMAV_PORT || 3310), timeoutMs: Number(env.CLAMAV_TIMEOUT_MS || 15_000) }
}

const CHUNK = 64 * 1024

export function scanBuffer(
  buf: Buffer,
  config = clamavConfig(),
): Promise<ScanResult> {
  if (!config) return Promise.resolve({ status: 'skipped' })
  return new Promise((resolve) => {
    let reply = ''
    let settled = false
    const done = (result: ScanResult) => {
      if (settled) return
      settled = true
      socket.destroy()
      resolve(result)
    }
    const socket = connect({ host: config.host, port: config.port })
    socket.setTimeout(config.timeoutMs, () => done({ status: 'error', error: 'timeout' }))
    socket.on('error', (error) => done({ status: 'error', error: error.message }))
    socket.on('data', (data) => {
      reply += data.toString('utf8')
    })
    socket.on('end', () => {
      // Reply: "stream: OK", "stream: <Signature> FOUND" or "<reason> ERROR" (NUL-terminated).
      const text = reply.replace(/\0/g, '').trim()
      if (/:\s*OK$/.test(text)) return done({ status: 'clean' })
      const found = /:\s*(.+)\s+FOUND$/.exec(text)
      if (found) return done({ status: 'infected', signature: found[1]! })
      done({ status: 'error', error: text || 'empty reply' })
    })
    socket.on('connect', () => {
      socket.write('zINSTREAM\0')
      for (let offset = 0; offset < buf.length; offset += CHUNK) {
        const chunk = buf.subarray(offset, offset + CHUNK)
        const size = Buffer.alloc(4)
        size.writeUInt32BE(chunk.length)
        socket.write(size)
        socket.write(chunk)
      }
      socket.end(Buffer.alloc(4))
    })
  })
}
