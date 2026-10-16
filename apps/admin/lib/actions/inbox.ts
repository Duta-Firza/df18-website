'use server'

import { getInquiry, inquiryStatuses, recordAudit, setInquiryStatus, type InquiryStatus } from '@df18/db/admin'
import { runAction } from './helpers'

export async function setInquiryStatusAction(id: string, status: InquiryStatus) {
  return runAction({ inbox: ['write'] }, async ({ actor }) => {
    if (!inquiryStatuses.includes(status)) throw new Error('Status tidak valid')
    const inquiry = await getInquiry(id)
    if (!inquiry) throw new Error('Pesan tidak ditemukan')
    await setInquiryStatus(id, status)
    await recordAudit(actor, 'inquiry.status', { type: 'inquiry', id, label: String(inquiry.email) }, { from: inquiry.status, to: status })
    return { data: undefined }
  })
}
