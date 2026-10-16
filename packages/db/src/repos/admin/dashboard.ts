import { connectDb } from '../../connection'
import { AuditLogModel, EmailOutboxModel, FeedItemModel, FeedSourceModel, InquiryModel, PageModel, PostModel } from '../../models'
import { withId } from './util'

export async function getDashboardSummary() {
  await connectDb()
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30)
  const [newInquiries, inquiries30d, pages, drafts, scheduled, posts, feedSources, feedItems, failedEmails, recentInquiries, recentAudit] =
    await Promise.all([
      InquiryModel.countDocuments({ status: 'new' }),
      InquiryModel.countDocuments({ createdAt: { $gte: since }, status: { $ne: 'spam' } }),
      PageModel.countDocuments({ status: 'published' }),
      PageModel.countDocuments({ draft: { $exists: true } }),
      PageModel.countDocuments({ publishAt: { $exists: true } }),
      PostModel.countDocuments({ status: 'published' }),
      FeedSourceModel.find({}, { key: 1, name: 1, lastStatus: 1, lastFetchedAt: 1, lastError: 1, active: 1 }).lean(),
      FeedItemModel.countDocuments(),
      EmailOutboxModel.countDocuments({ status: 'failed' }),
      InquiryModel.find({ status: { $ne: 'spam' } }).sort({ createdAt: -1 }).limit(5).lean(),
      AuditLogModel.find().sort({ at: -1 }).limit(8).lean(),
    ])
  return {
    counts: { newInquiries, inquiries30d, pages, drafts, scheduled, posts, feedItems, failedEmails },
    feedSources: feedSources.map((d) => withId(d)),
    recentInquiries: recentInquiries.map((d) => withId(d)),
    recentAudit: recentAudit.map((d) => withId(d)),
  }
}
