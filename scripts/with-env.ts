/**
 * Runs a command with the monorepo root .env loaded into the environment, so every child process
 * (e.g. Next.js proxy and render workers) inherits it. Variables already set (CI, containers) win.
 * Arguments may reference env vars as `{NAME:default}`, expanded after .env is loaded, e.g.
 *   node ../../scripts/with-env.ts next dev --port {PORT:3000}
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const envFile = fileURLToPath(new URL('../.env', import.meta.url))
if (existsSync(envFile)) process.loadEnvFile(envFile)

const expand = (arg: string) =>
  arg.replace(/\{([A-Z0-9_]+)(?::([^}]*))?\}/g, (_, name: string, fallback = '') => process.env[name] || fallback)

const [command, ...args] = process.argv.slice(2).map(expand)
if (!command) {
  console.error('Usage: with-env <command> [...args]')
  process.exit(1)
}
// Resolve local binaries (e.g. `next`) even when not started through a package script.
const PATH = [join(process.cwd(), 'node_modules/.bin'), process.env.PATH].filter(Boolean).join(delimiter)
const child = spawn(command, args, { stdio: 'inherit', env: { ...process.env, PATH } })
child.on('error', (error) => {
  console.error(`with-env: could not start "${command}": ${error.message}`)
  process.exit(1)
})
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => child.kill(signal))
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)))
