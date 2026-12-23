import { Schema } from 'mongoose'
import { defineModel } from './util'

/**
 * First-party visitor analytics (no cookies, no IP storage). Raw events live in a time-series
 * collection that expires (retention set in the admin, applied with collMod); dashboards read daily
 * rollups, which hold counts only and are kept.
 */

/** Default raw-event retention; the admin setting overrides it (see @df18/analytics/settings). */
export const ANALYTICS_RAW_RETENTION_DAYS = 90

export const AnalyticsEventModel = defineModel(
  'AnalyticsEvent',
  new Schema(
    {
      ts: { type: Date, required: true },
      meta: { site: String, locale: String, _id: false },
      /** p = pageview, e = engagement (active time), o = outbound click, v = custom event. */
      type: { type: String, enum: ['p', 'e', 'o', 'v'], required: true },
      path: { type: String, required: true },
      /** Daily-rotating pseudonymous visitor id: hash(salt of the day, IP, user agent). */
      vid: { type: String, required: true },
      ref: String,
      utm: { s: String, m: String, c: String, t: String, n: String, _id: false },
      country: String,
      device: String,
      browser: String,
      os: String,
      /** Engaged milliseconds (type e). */
      dur: Number,
      /** Custom event name (type v) / outbound URL (type o). */
      name: String,
      props: { type: Schema.Types.Mixed, default: undefined },
    },
    {
      versionKey: false,
      timeseries: { timeField: 'ts', metaField: 'meta', granularity: 'seconds' },
      expireAfterSeconds: ANALYTICS_RAW_RETENTION_DAYS * 24 * 60 * 60,
    },
  )
    // MongoDB creates { meta, ts } for new time-series collections; declared so syncIndexes keeps it.
    .index({ meta: 1, ts: 1 })
    .index({ 'meta.site': 1, ts: -1 }),
  'analytics_events',
)

/**
 * Daily counts per scope (site/locale, `*` = all) and dimension (total, hour, page, referrer, utm_*,
 * country, device, browser, os, event, outbound). Visitors are unique within the day.
 */
export const AnalyticsRollupModel = defineModel(
  'AnalyticsRollup',
  new Schema(
    {
      day: { type: String, required: true },
      site: { type: String, required: true },
      locale: { type: String, required: true },
      dim: { type: String, required: true },
      key: { type: String, default: '' },
      visitors: { type: Number, default: 0 },
      visits: { type: Number, default: 0 },
      pageviews: { type: Number, default: 0 },
      entries: { type: Number, default: 0 },
      bounces: { type: Number, default: 0 },
      /** Engaged milliseconds (visit time for total/sources, time on page for pages). */
      duration: { type: Number, default: 0 },
      events: { type: Number, default: 0 },
    },
    { versionKey: false, timestamps: { createdAt: false, updatedAt: true } },
  )
    .index({ day: 1, site: 1, locale: 1, dim: 1, key: 1 }, { unique: true })
    .index({ site: 1, locale: 1, dim: 1, day: 1 }),
  'analytics_rollups',
)

/** One random salt per WIB day; deleted 48 h after the day starts, which makes visitor ids unlinkable. */
export const AnalyticsSaltModel = defineModel(
  'AnalyticsSalt',
  new Schema(
    {
      _id: { type: String },
      salt: { type: String, required: true },
      expiresAt: { type: Date, required: true },
    },
    { versionKey: false },
  ).index({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  'analytics_salts',
)

/** Analytics settings (single document). */
export const AnalyticsSettingsModel = defineModel(
  'AnalyticsSettings',
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      value: { type: Schema.Types.Mixed, required: true },
      updatedBy: { id: String, email: String, _id: false },
    },
    { timestamps: true },
  ),
  'analytics_settings',
)
