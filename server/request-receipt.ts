import type { Database } from './database.ts'
import type { Receipt } from './contracts.ts'
import type { AccountMailDelivery } from './account-email.ts'

type Job = { request_id: number; email_version: string; created_at: number }

/** Acuse independiente de aprobación/activación. Un único envío por solicitud. */
export function requestReceipts(db: Database, deliver?: AccountMailDelivery) {
  let working = false, rerun = false, stopped = false
  // Un POST de resultado incierto nunca se repite automáticamente.
  db.prepare("UPDATE request_receipts SET state='failed',error_code='interrupted',updated_at=? WHERE state='sending'").run(Date.now())
  const current = (job: Job) => db.prepare("SELECT id FROM requests WHERE id=? AND email=? AND status='pendiente'").get(job.request_id, job.email_version)
  const service = {
    stop() { stopped = true },
    /** Dentro de la transacción que guarda una solicitud nueva, jamás al reintentar su clave. */
    submitted(id: number) {
      if (!deliver) return
      const row = db.prepare("SELECT email FROM requests WHERE id=? AND status='pendiente'").get(id)
      if (!row) return
      const now = Date.now()
      db.prepare("INSERT INTO request_receipts(request_id,email_version,state,created_at,updated_at) VALUES (?,?,'pending',?,?) ON CONFLICT(request_id) DO NOTHING").run(id, String(row.email), now, now)
    },
    status(id: string): Receipt['receiptEmail'] {
      if (!deliver) return 'disabled'
      const row = db.prepare('SELECT state FROM request_receipts WHERE request_id=?').get(Number(id.slice(4)))
      return row?.state as Receipt['receiptEmail']
    },
    async deliverPending(): Promise<void> {
      if (!deliver || stopped) return
      if (working) { rerun = true; return }
      working = true
      try {
        const jobs = db.prepare("SELECT request_id,email_version,created_at FROM request_receipts WHERE state='pending' ORDER BY created_at,request_id LIMIT 100").all() as Job[]
        for (const job of jobs) {
          if (stopped) return
          if (!current(job) || job.created_at < Date.now() - 24 * 60 * 60_000) {
            db.prepare("UPDATE request_receipts SET state='cancelled',updated_at=? WHERE request_id=? AND state='pending'").run(Date.now(), job.request_id)
            continue
          }
          if (!db.prepare("UPDATE request_receipts SET state='sending',updated_at=? WHERE request_id=? AND state='pending'").run(Date.now(), job.request_id).changes) continue
          try {
            await deliver({ to: job.email_version, kind: 'request-received', requestId: `CAI-${String(job.request_id).padStart(4, '0')}`, path: '/login', expiresAt: new Date(job.created_at + 24 * 60 * 60_000).toISOString() })
            if (stopped) return
            db.prepare("UPDATE request_receipts SET state='accepted',accepted_at=?,updated_at=? WHERE request_id=? AND state='sending'").run(Date.now(), Date.now(), job.request_id)
          } catch {
            if (stopped) return
            db.prepare("UPDATE request_receipts SET state='failed',error_code='delivery_failed',updated_at=? WHERE request_id=? AND state='sending'").run(Date.now(), job.request_id)
          }
        }
        if (jobs.length === 100) rerun = true
      } finally {
        working = false
        if (rerun && !stopped) { rerun = false; await service.deliverPending() }
      }
    },
  }
  return service
}
