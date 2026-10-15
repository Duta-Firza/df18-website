import { Schema } from 'mongoose'
import { defineModel } from './util'

export const FeedSourceModel = defineModel(
  'FeedSource',
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      url: { type: String, required: true },
      sites: { type: [String], default: ['corporate', 'csirt'] },
      category: { type: String, enum: ['vulnerability', 'threat', 'strategy'], required: true },
      active: { type: Boolean, default: true },
      lastFetchedAt: Date,
      lastStatus: String,
      lastError: String,
      etag: String,
      lastModified: String,
    },
    { timestamps: true },
  ),
  'feed_sources',
)

/** Aggregated items; expire after 90 days. */
export const FeedItemModel = defineModel(
  'FeedItem',
  new Schema(
    {
      source: { type: String, required: true },
      guid: { type: String, required: true },
      title: { type: String, required: true },
      link: { type: String, required: true },
      summary: { type: String, default: '' },
      publishedAt: { type: Date, required: true },
      fetchedAt: { type: Date, default: () => new Date() },
    },
    { timestamps: false },
  )
    .index({ source: 1, guid: 1 }, { unique: true })
    .index({ publishedAt: -1 })
    .index({ fetchedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 }),
  'feed_items',
)
