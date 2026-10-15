import { listDueEmails } from '@df18/db'
import { deliverEmail } from '@df18/email'

/** Send queued emails that are due (new or waiting for a retry). */
export async function drainOutbox(limit = 20) {
  const due = await listDueEmails(limit)
  let sent = 0
  for (const mail of due) if (await deliverEmail(String(mail._id))) sent++
  return { due: due.length, sent }
}
