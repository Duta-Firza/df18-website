import type { InquiryStatus } from '@df18/db/admin'

/** Client-safe copy of the status list (the db package must not reach the browser bundle). */
export const statuses: InquiryStatus[] = ['new', 'in_progress', 'closed', 'spam']

export const statusLabel: Record<InquiryStatus, string> = {
  new: 'Baru',
  in_progress: 'Diproses',
  closed: 'Selesai',
  spam: 'Spam',
}

export const statusTone: Record<InquiryStatus, 'primary' | 'warning' | 'success' | 'neutral'> = {
  new: 'primary',
  in_progress: 'warning',
  closed: 'success',
  spam: 'neutral',
}
