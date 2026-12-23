/**
 * Bundles the database/admin CLIs into self-contained ESM files for production servers, which only
 * receive the Next.js standalone output (no workspace sources, no tsx, no full node_modules).
 *   node scripts/build-tools.ts            → dist/tools/{migrate,seed,create-super-admin,revalidate}.mjs
 * Run on the server with the runtime env file, e.g.
 *   node --env-file=/opt/df18/shared/.env tools/migrate.mjs
 * geoip-update.ts has no dependencies and is copied as-is (Node 24 runs TypeScript directly).
 */
import { copyFileSync, mkdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import { build } from 'esbuild'

const root = path.join(import.meta.dirname, '..')
const outdir = path.join(root, 'dist/tools')

const entryPoints = {
  migrate: 'packages/db/src/cli/migrate.ts',
  seed: 'packages/db/src/cli/seed.ts',
  'create-super-admin': 'packages/auth/src/cli/create-super-admin.ts',
  revalidate: 'scripts/revalidate.ts',
}

rmSync(outdir, { recursive: true, force: true })
mkdirSync(outdir, { recursive: true })

await build({
  absWorkingDir: root,
  entryPoints: Object.fromEntries(
    Object.entries(entryPoints).map(([name, file]) => [name, path.join(root, file)]),
  ),
  outdir,
  outExtension: { '.js': '.mjs' },
  bundle: true,
  platform: 'node',
  target: 'node24',
  format: 'esm',
  // Shared code (mongoose, models) goes into chunks instead of being repeated in every tool.
  splitting: true,
  chunkNames: 'chunks/[name]-[hash]',
  minify: false,
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
  // CommonJS dependencies (mongoose, mongodb) expect require/__dirname, which ESM doesn't have.
  banner: {
    js: [
      "import { createRequire as __df18CreateRequire } from 'node:module';",
      "import { fileURLToPath as __df18FileURLToPath } from 'node:url';",
      "import { dirname as __df18Dirname } from 'node:path';",
      'const require = __df18CreateRequire(import.meta.url);',
      'const __filename = __df18FileURLToPath(import.meta.url);',
      'const __dirname = __df18Dirname(__filename);',
    ].join('\n'),
  },
  external: [
    // Optional MongoDB driver add-ons, loaded in try/catch only when configured.
    'kerberos',
    '@mongodb-js/zstd',
    'snappy',
    'socks',
    'aws4',
    'mongodb-client-encryption',
    'gcp-metadata',
    '@aws-sdk/credential-providers',
    // Better Auth's nextCookies() imports next/headers lazily and only inside requests.
    'next',
    'next/*',
  ],
})

copyFileSync(path.join(root, 'scripts/geoip-update.ts'), path.join(outdir, 'geoip-update.ts'))
console.log(`tools → ${path.relative(root, outdir)}`)
