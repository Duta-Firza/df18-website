/**
 * Database side of the analytics e2e test (run with tsx, environment from the root .env):
 *   tsx e2e/analytics-helper.ts <command> '<json args>'
 * Prints one `__RESULT__<json>` line. Test traffic is identified by visitor id: the same daily hash
 * the server computes from (salt, X-Real-IP, user agent), for today's and yesterday's WIB salt.
 * Commands:
 *   settings {}                      enabled / honorGpc / excluded IPs
 *   events   { visitors, wait? }     events of these visitors; with wait {type?, name?, min} it
 *                                    polls (≤ 8 s) until that many matching ones are stored
 *   scan     { needles, minutes }    stored events of the last minutes containing a needle
 *   rollup   { visitors }            rollupDays([today]); rollups vs raw counts
 *   inquiry  { email }               newest contact inquiry of this address (interest)
 *   cleanup  { visitors, emails }    delete the test events (then re-roll their days), contact
 *                                    inquiries + their emails, and the rate-limit counters of
 *                                    these IPs/addresses
 */
import { connectDb, disconnectDb } from '@df18/db'
import {
  AnalyticsEventModel,
  AnalyticsSaltModel,
  EmailOutboxModel,
  InquiryModel,
  RateLimitModel,
} from '@df18/db/models'
import { addDays, wibDay, type Scope } from '@df18/analytics'
import { rawCounts, summary } from '@df18/analytics/queries'
import { rollupDay, rollupDays, type RawEvent } from '@df18/analytics/rollup'
import { getAnalyticsSettings } from '@df18/analytics/settings'
import { dailySalt, visitorId } from '@df18/analytics/visitor'

type Args = Record<string, unknown>
type Visitor = { ip: string; ua: string }

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Visitor ids of (ip, ua) under today's salt and, if it still exists, yesterday's. */
async function vids(visitors: Visitor[]) {
  const today = wibDay(new Date())
  const salts = [await dailySalt()]
  const previous = await AnalyticsSaltModel.findById(addDays(today, -1)).lean<{ salt: string }>()
  if (previous) salts.push(previous.salt)
  return visitors.flatMap(({ ip, ua }) => salts.map((salt) => visitorId(salt, ip, ua)))
}

const plain = (doc: Record<string, unknown>) => {
  const { _id, ...rest } = doc
  return { ...rest, _id: String(_id) }
}

const commands: Record<string, (args: Args) => Promise<unknown>> = {
  async settings() {
    const s = await getAnalyticsSettings()
    return { enabled: s.enabled, honorGpc: s.honorGpc, excludedIps: s.excludedIps }
  },

  async events({ visitors, wait, timeoutMs = 8000 }) {
    const ids = await vids(visitors as Visitor[])
    const until = wait as { type?: string; name?: string; min: number } | undefined
    const deadline = Date.now() + Number(timeoutMs)
    for (;;) {
      const docs = await AnalyticsEventModel.find({ vid: { $in: ids } })
        .sort({ ts: 1, _id: 1 })
        .lean()
      const matching = until
        ? docs.filter(
            (d) => (!until.type || d.type === until.type) && (!until.name || d.name === until.name),
          )
        : []
      if (!until || matching.length >= until.min || Date.now() > deadline)
        return { vids: ids, events: docs.map((d) => plain(d as Record<string, unknown>)) }
      await sleep(200)
    }
  },

  async scan({ needles, minutes = 120 }) {
    const since = new Date(Date.now() - Number(minutes) * 60_000)
    const list = (needles as string[]).map((n) => n.toLowerCase())
    let scanned = 0
    const hits: unknown[] = []
    for await (const doc of AnalyticsEventModel.find({ ts: { $gte: since } })
      .lean()
      .cursor()) {
      scanned++
      const text = JSON.stringify(doc).toLowerCase()
      if (list.some((n) => text.includes(n))) hits.push(plain(doc as Record<string, unknown>))
    }
    return { scanned, hits }
  },

  async rollup({ visitors }) {
    const today = wibDay(new Date())
    const range = { from: today, to: today }
    const scopes: Scope[] = [
      { site: '*', locale: '*' },
      { site: 'corporate', locale: '*' },
      { site: 'csirt', locale: '*' },
      { site: '*', locale: 'en' },
      { site: 'csirt', locale: 'en' },
    ]
    // Real visitors may browse meanwhile: retry until no raw event arrived during the rollup.
    let compared: unknown[] = []
    let stable = false
    for (let attempt = 0; attempt < 5 && !stable; attempt++) {
      const before = await rawCounts(range, { site: '*', locale: '*' })
      await rollupDays([today])
      compared = await Promise.all(
        scopes.map(async (scope) => {
          const [rolled, raw] = await Promise.all([summary(range, scope), rawCounts(range, scope)])
          return { scope, rollup: { pageviews: rolled.pageviews, events: rolled.events }, raw }
        }),
      )
      const after = await rawCounts(range, { site: '*', locale: '*' })
      stable = before.pageviews === after.pageviews && before.events === after.events
    }

    // Dedicated scope: the test visitors' own events through the same rollup code.
    const ids = await vids(visitors as Visitor[])
    const own = await AnalyticsEventModel.find({ vid: { $in: ids } }).lean<
      (Omit<RawEvent, 'site' | 'locale'> & { meta: { site: string; locale: string } })[]
    >()
    const docs = rollupDay(
      today,
      own.map(({ meta, ...e }) => ({ ...e, site: meta.site, locale: meta.locale })),
    )
    const totals = docs
      .filter((d) => d.dim === 'total')
      .map(({ site, locale, visitors: v, visits, pageviews, events }) => ({
        site,
        locale,
        visitors: v,
        visits,
        pageviews,
        events,
      }))
    const count = (filter: (e: (typeof own)[number]) => boolean) => own.filter(filter).length
    return {
      stable,
      compared,
      own: {
        totals,
        raw: {
          visitors: new Set(own.filter((e) => e.type === 'p').map((e) => e.vid)).size,
          pageviews: count((e) => e.type === 'p'),
          events: count((e) => e.type === 'v'),
          corporate: count((e) => e.type === 'p' && e.meta.site === 'corporate'),
          csirt: count((e) => e.type === 'p' && e.meta.site === 'csirt'),
          en: count((e) => e.type === 'p' && e.meta.locale === 'en'),
        },
      },
    }
  },

  async inquiry({ email }) {
    const doc = await InquiryModel.findOne({ email: String(email) })
      .sort({ createdAt: -1 })
      .lean<{ interest?: string }>()
    return doc ? { interest: doc.interest ?? null } : null
  },

  async cleanup({ visitors = [], emails = [] }) {
    const ids = await vids(visitors as Visitor[])
    const days = new Set<string>()
    for (const e of await AnalyticsEventModel.find({ vid: { $in: ids } }, { ts: 1 }).lean())
      days.add(wibDay(e.ts as Date))
    const events = ids.length
      ? (await AnalyticsEventModel.deleteMany({ vid: { $in: ids } })).deletedCount
      : 0
    const rolled = days.size ? await rollupDays([...days].sort()) : []

    const addresses = (emails as string[]).map((e) => e.toLowerCase())
    const inquiries = await InquiryModel.find({ email: { $in: addresses } }, { _id: 1 }).lean()
    const inquiryIds = inquiries.map((i) => String(i._id))
    // Test addresses only ("unknown" is every local request without X-Real-IP).
    const ips = (visitors as Visitor[]).map((v) => v.ip).filter((ip) => ip !== 'unknown')
    const keys = [...addresses, ...ips].map(escape).join('|')
    return {
      events,
      rolled,
      inquiries: (await InquiryModel.deleteMany({ email: { $in: addresses } })).deletedCount,
      outbox: (
        await EmailOutboxModel.deleteMany({
          $or: [{ to: { $in: addresses } }, { 'ref.id': { $in: inquiryIds } }],
        })
      ).deletedCount,
      rateLimits: keys
        ? (
            await RateLimitModel.deleteMany({
              _id: { $regex: `^[a-z:]+:((ip|email):)?(${keys}):` },
            })
          ).deletedCount
        : 0,
    }
  },
}

const [command = '', raw = '{}'] = process.argv.slice(2)
const run = commands[command]
if (!run) {
  console.error(`unknown command: ${command}`)
  process.exit(1)
}
try {
  await connectDb()
  const result = await run(JSON.parse(raw) as Args)
  process.stdout.write(`\n__RESULT__${JSON.stringify(result ?? null)}\n`)
} finally {
  await disconnectDb()
}
