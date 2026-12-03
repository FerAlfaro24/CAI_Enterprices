import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createApplication } from '../app.ts'
import { accessRepository } from '../access-repository.ts'
import { validateSubmission } from '../validation.ts'
import { requestReceipts } from '../request-receipt.ts'
import { accountEmail, type AccountMail, type AccountMailDelivery } from '../account-email.ts'
import { accountEmailContent } from '../email-delivery.ts'
import type { GoogleIdentity } from '../google-auth.ts'

const registration = (email = 'receipt@example.test') => ({
  className: 'Inglés', firstName: 'Alumno', lastName: 'Acuse', birthDate: '2000-01-01', email,
  displayName: 'Alumno A.', avatarColor: '#1f56d6', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: true,
})

function fixture(deliver?: AccountMailDelivery) {
  const app = createApplication(':memory:')
  const receipts = requestReceipts(app.db, deliver)
  const repo = accessRepository(app.db, undefined, receipts.submitted)
  return { ...app, receipts, repo, close() { receipts.stop(); app.db.close() } }
}

test('Acuse: solicitud guardada e idempotente, un correo sin conceder acceso', async t => {
  const messages: AccountMail[] = [], f = fixture(async m => { messages.push(m) })
  t.after(f.close)
  const input = validateSubmission(registration()), key = randomUUID()
  const receipt = f.repo.submit(input, key)
  assert.equal(f.receipts.status(receipt.id), 'pending')
  assert.deepEqual(f.repo.submit(input, key), receipt)
  await Promise.all([f.receipts.deliverPending(), f.receipts.deliverPending()])
  assert.equal(messages.length, 1)
  assert.deepEqual(messages[0], {
    to: input.email, kind: 'request-received', requestId: receipt.id, path: '/login',
    expiresAt: messages[0]!.expiresAt,
  })
  assert.equal(f.receipts.status(receipt.id), 'accepted')
  assert.equal(f.repo.requests()[0]!.status, 'pendiente')
  for (const table of ['students', 'student_accounts', 'student_invitations', 'student_sessions']) {
    assert.equal(f.db.prepare(`SELECT count(*) AS n FROM ${table}`).get()!.n, 0)
  }
  const body = accountEmailContent(messages[0]!, 'https://cai.example.test')
  assert.equal(body.subject, 'Recibimos tu solicitud en CAI')
  assert.ok(body.text.includes(receipt.id) && body.text.includes('pendiente de revisión'))
  assert.ok(body.text.includes('Es obligatoria; después podrás entrar con Google') && body.html.includes('Es obligatoria; después podrás entrar con Google'))
  assert.ok(!body.text.includes(input.birthDate) && !body.text.includes('token='))
  await f.receipts.deliverPending()
  assert.equal(messages.length, 1)
})

test('Acuse y aprobación son envíos separados; una aprobación rápida cancela el acuse pendiente', async t => {
  const messages: AccountMail[] = [], f = fixture(async m => { messages.push(m) })
  t.after(f.close)
  const actor = Number(f.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','QA','unused','admin')").run().lastInsertRowid)
  const accounts = accountEmail(f.db, async m => { messages.push(m) })
  t.after(accounts.stop)
  const repo = accessRepository(f.db, accounts.approved, f.receipts.submitted)
  const first = repo.submit(validateSubmission(registration()), randomUUID())
  await f.receipts.deliverPending()
  repo.decide(first.id, 1, 'approve', actor)
  await accounts.deliverPending()
  assert.deepEqual(messages.map(m => m.kind), ['request-received', 'activation'])
  const second = repo.submit(validateSubmission(registration('second@example.test')), randomUUID())
  repo.decide(second.id, 1, 'approve', actor)
  await f.receipts.deliverPending()
  assert.equal(f.receipts.status(second.id), 'cancelled')
  assert.equal(messages.filter(m => m.to === 'second@example.test').length, 0)
})

test('Fallo de acuse conserva la solicitud y no expone ni reintenta errores privados', async t => {
  let attempts = 0
  const f = fixture(async () => { attempts++; throw Error('credencial privada del proveedor') })
  t.after(f.close)
  const receipt = f.repo.submit(validateSubmission(registration()), randomUUID())
  await f.receipts.deliverPending()
  await f.receipts.deliverPending()
  assert.equal(attempts, 1)
  assert.equal(f.receipts.status(receipt.id), 'failed')
  assert.equal(f.repo.requests()[0]!.status, 'pendiente')
  assert.ok(!JSON.stringify(f.db.prepare('SELECT * FROM request_receipts').all()).includes('credencial privada'))
})

test('Reinicio distingue envíos pendientes de envíos interrumpidos sin duplicarlos', async t => {
  const messages: AccountMail[] = [], f = fixture(async m => { messages.push(m) })
  t.after(f.close)
  const first = f.repo.submit(validateSubmission(registration()), randomUUID())
  const second = f.repo.submit(validateSubmission(registration('second@example.test')), randomUUID())
  f.db.prepare("UPDATE request_receipts SET state='sending' WHERE request_id=?").run(Number(second.id.slice(4)))
  f.receipts.stop()
  const resumed = requestReceipts(f.db, async m => { messages.push(m) })
  t.after(resumed.stop)
  await resumed.deliverPending()
  await resumed.deliverPending()
  assert.equal(resumed.status(first.id), 'accepted')
  assert.equal(resumed.status(second.id), 'failed')
  assert.equal(messages.length, 1)
})

test('Sin proveedor no promete correo ni crea trabajo; rollback de solicitud incluye acuse', t => {
  const f = fixture()
  t.after(f.close)
  const receipt = f.repo.submit(validateSubmission(registration()), randomUUID())
  assert.equal(f.receipts.status(receipt.id), 'disabled')
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM request_receipts').get()!.n, 0)
  const receipts = requestReceipts(f.db, async () => {})
  t.after(receipts.stop)
  const broken = accessRepository(f.db, undefined, id => { receipts.submitted(id); throw Error('rollback ficticio') })
  assert.throws(() => broken.submit(validateSubmission(registration('rollback@example.test')), randomUUID()))
  assert.equal(f.db.prepare("SELECT count(*) AS n FROM requests WHERE email='rollback@example.test'").get()!.n, 0)
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM request_receipts').get()!.n, 0)
})

test('Acuse caducado o de solicitud rechazada no se envía', async t => {
  let sent = 0
  const f = fixture(async () => { sent++ })
  t.after(f.close)
  const expired = f.repo.submit(validateSubmission(registration()), randomUUID())
  const rejected = f.repo.submit(validateSubmission(registration('rejected@example.test')), randomUUID())
  f.db.prepare('UPDATE request_receipts SET created_at=0 WHERE request_id=?').run(Number(expired.id.slice(4)))
  f.db.prepare("UPDATE requests SET status='rechazada' WHERE id=?").run(Number(rejected.id.slice(4)))
  await f.receipts.deliverPending()
  assert.equal(sent, 0)
  assert.equal(f.receipts.status(expired.id), 'cancelled')
  assert.equal(f.receipts.status(rejected.id), 'cancelled')
})

test('HTTP normal y Google: acuse automático, estado privado y reintento sin segundo correo', async t => {
  const messages: AccountMail[] = []
  const app = createApplication(':memory:', {
    clientId: '123456-fixture.apps.googleusercontent.com',
    verify: async credential => JSON.parse(credential) as GoogleIdentity,
  }, { emailDelivery: async message => { messages.push(message) } })
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  t.after(() => new Promise<void>(resolve => app.server.close(() => resolve())))
  const address = app.server.address(); assert.ok(address && typeof address === 'object')
  const origin = `http://127.0.0.1:${address.port}`, jar = new Map<string, string>()
  const call = async (path: string, data?: unknown, key?: string) => {
    const response = await fetch(origin + '/api/local' + path, {
      method: data ? 'POST' : 'GET', headers: { Origin: origin, Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; '),
        'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
      ...(data ? { body: JSON.stringify(data) } : {}),
    })
    for (const cookie of response.headers.getSetCookie()) {
      const [name, value] = cookie.split(';')[0]!.split('=')
      if (value) jar.set(name!, value); else jar.delete(name!)
    }
    return response
  }
  const key = randomUUID(), data = registration()
  const normal = await call('/requests', data, key)
  assert.equal(normal.status, 201)
  assert.ok(['pending', 'accepted'].includes((await normal.json() as { receiptEmail: string }).receiptEmail))
  assert.equal((await call('/requests', data, key)).status, 201)
  const challenge = await (await call('/google/challenge', {})).json() as { nonce: string }
  assert.equal((await call('/google/signin', { credential: JSON.stringify({ subject: 'receipt-google', email: 'google@example.test', nonce: challenge.nonce }) })).status, 200)
  assert.equal((await call('/google/profile', registration('google@example.test'), randomUUID())).status, 201)
  for (let n = 0; n < 50 && messages.length < 2; n++) await new Promise(resolve => setTimeout(resolve, 10))
  assert.equal(messages.length, 2)
  assert.ok(messages.every(message => message.kind === 'request-received'))
  const state = await (await call('/google/session')).json() as { status: string; receiptEmail: string }
  assert.equal(state.status, 'pending'); assert.equal(state.receiptEmail, 'accepted')
  assert.equal((await fetch(origin + '/api/local/students')).status, 401)
})

test('Acuse rechaza folios y enlaces de activación inyectados', () => {
  const mail: AccountMail = { kind: 'request-received', requestId: 'CAI-0001', to: 'student@example.test', path: '/login', expiresAt: new Date().toISOString() }
  for (const patch of [{ requestId: '<img src=x>' }, { path: '/activar#token=' + 'a'.repeat(64) }, { path: 'https://other.example.test/login' }, { to: 'x\r\nBcc: other@example.test' }]) {
    assert.throws(() => accountEmailContent({ ...mail, ...patch }, 'https://cai.example.test'))
  }
})
