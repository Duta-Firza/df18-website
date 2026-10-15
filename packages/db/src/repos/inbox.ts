import { connectDb } from '../connection'
import { EmailOutboxModel, InquiryModel } from '../models'

export type InquiryInput = {
  name: string
  company?: string
  email: string
  phone?: string
  interest?: string
  message: string
  locale: string
  sourcePath?: string
}

export async function createInquiry(input: InquiryInput): Promise<string> {
  await connectDb()
  const doc = await InquiryModel.create(input)
  return String(doc._id)
}

export type OutgoingEmail = {
  to: string[]
  replyTo?: string
  subject: string
  html: string
  text: string
  ref?: { kind: string; id: string }
}

export async function enqueueEmail(email: OutgoingEmail): Promise<string> {
  await connectDb()
  const doc = await EmailOutboxModel.create(email)
  return String(doc._id)
}

export async function listDueEmails(limit = 20) {
  await connectDb()
  return EmailOutboxModel.find({ status: 'pending', sendAfter: { $lte: new Date() } })
    .sort({ sendAfter: 1 })
    .limit(limit)
    .lean()
}

export async function getEmail(id: string) {
  await connectDb()
  return EmailOutboxModel.findById(id).lean()
}

export async function markEmailSent(id: string, messageId?: string) {
  await connectDb()
  await EmailOutboxModel.updateOne(
    { _id: id },
    { $set: { status: 'sent', sentAt: new Date(), messageId }, $inc: { attempts: 1 } },
  )
}

/** Retry with exponential backoff (1, 2, 4 … minutes); give up after 8 attempts. */
export async function markEmailFailed(id: string, error: string, attempts: number) {
  await connectDb()
  const next = attempts + 1
  await EmailOutboxModel.updateOne(
    { _id: id },
    {
      $set: {
        status: next >= 8 ? 'failed' : 'pending',
        lastError: error.slice(0, 1000),
        sendAfter: new Date(Date.now() + 2 ** attempts * 60_000),
      },
      $inc: { attempts: 1 },
    },
  )
}
