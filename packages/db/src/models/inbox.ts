import { Schema } from 'mongoose'
import { defineModel } from './util'

/** Contact-form submissions. */
export const InquiryModel = defineModel(
  'Inquiry',
  new Schema(
    {
      name: { type: String, required: true },
      company: String,
      email: { type: String, required: true },
      phone: String,
      interest: String,
      message: { type: String, required: true },
      locale: String,
      sourcePath: String,
      status: { type: String, enum: ['new', 'in_progress', 'closed', 'spam'], default: 'new' },
    },
    { timestamps: true },
  ).index({ status: 1, createdAt: -1 }),
  'inquiries',
)

/** Outgoing email queue; sent immediately when possible, retried by the outbox job. */
export const EmailOutboxModel = defineModel(
  'EmailOutbox',
  new Schema(
    {
      to: { type: [String], required: true },
      replyTo: String,
      subject: { type: String, required: true },
      html: { type: String, required: true },
      text: { type: String, required: true },
      status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
      attempts: { type: Number, default: 0 },
      lastError: String,
      sendAfter: { type: Date, default: () => new Date() },
      sentAt: Date,
      messageId: String,
      ref: { type: { kind: String, id: String }, _id: false },
    },
    { timestamps: true },
  ).index({ status: 1, sendAfter: 1 }),
  'email_outbox',
)
