/**
 * Copies third-party browser files that must be served from our own origin (strict CSP).
 * Runs before `dev` and `build` of the web app.
 */
import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const web = join(dirname(fileURLToPath(import.meta.url)), '../apps/web')
const require = createRequire(join(web, 'package.json'))
const altchaDist = join(dirname(require.resolve('altcha/altcha.css')), '..')

const target = join(web, 'public/vendor/altcha')
mkdirSync(target, { recursive: true })
copyFileSync(join(altchaDist, 'workers/sha.js'), join(target, 'sha.js'))
console.log('vendor: altcha worker → public/vendor/altcha/sha.js')
