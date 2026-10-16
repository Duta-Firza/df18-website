import { connectDb } from '../../connection'
import { InquiryModel } from '../../models'
import { assertId, withId } from './util'

export const inquiryStatuses = ['new', 'in_progress', 'closed', 'spam'] as const
export type InquiryStatus = (typeof inquiryStatuses)[number]

export async function listInquiries({ status, page = 1, pageSize = 30 }: { status?: InquiryStatus; page?: number; pageSize?: number } = {}) {
  await connectDb()
  const filter = status ? { status } : { status: { $ne: 'spam' } }
  const [items, total] = await Promise.all([
    InquiryModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    InquiryModel.countDocuments(filter),
  ])
  return { items: items.map((d) => withId(d)), total }
}

export async function getInquiry(id: string) {
  await connectDb()
  const doc = await InquiryModel.findById(assertId(id)).lean()
  return doc ? withId(doc) : null
}

export async function setInquiryStatus(id: string, status: InquiryStatus) {
  await connectDb()
  await InquiryModel.updateOne({ _id: assertId(id) }, { $set: { status } })
}
