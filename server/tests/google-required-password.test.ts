import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createApplication } from '../app.ts'
import { accessRepository } from '../access-repository.ts'
import { validateSubmission } from '../validation.ts'
import { accountEmail, type AccountMail, type AccountMailDelivery } from '../account-email.ts'
import { studentAccounts } from '../student-accounts.ts'
import { accountEmailContent } from '../email-delivery.ts'

function fixture(deliver: AccountMailDelivery) {
  const app = createApplication(':memory:')
  const actor = Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','QA','unused','admin')").run().lastInsertRowid)
  const mail = accountEmail(app.db, deliver), repo = accessRepository(app.db, mail.approved), accounts = studentAccounts(app.db)
  const receipt = repo.submit(validateSubmission({ className: 'Inglés', firstName: 'Google', lastName: 'Prueba', birthDate: '2000-01-01', email: 'google-password@example.test', displayName: 'Google P.', avatarColor: '#1f56d6', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: true }), randomUUID())
  const id = Number(receipt.id.slice(4))
  app.db.prepare('INSERT INTO google_identities VALUES (?,?,?,?)').run('google-password-subject', 'google-password@example.test', id, new Date().toISOString())
  repo.decide(receipt.id, 1, 'approve', actor)
  return { ...app, actor, mail, repo, accounts, id, receipt, close() { mail.stop(); app.db.close() } }
}

function token(message: AccountMail) {
  assert.equal(message.kind, 'google-approved')
  if (message.kind !== 'google-approved' || !message.passwordPath) throw Error('Falta el enlace de contraseña.')
  return new URLSearchParams(message.passwordPath.split('#')[1]).get('token')!
}

test('Google: contraseña obligatoria conserva identidad, perfil y ambos accesos', async t => {
  const sent: AccountMail[] = [], f = fixture(async m => { sent.push(m) })
  t.after(f.close)
  assert.equal(f.accounts.forGoogle('google-password-subject'), null)
  assert.equal(await f.accounts.login('google-password@example.test', 'abcdefgh'), null)
  await f.mail.deliverPending()
  const message = sent[0]!, value = token(message)
  assert.equal(message.path, '/login')
  const content = accountEmailContent(message, 'https://cai.example.test')
  assert.ok(content.text.includes('Continuar con Google'))
  assert.ok(content.text.includes('Crear contraseña de CAI'))
  assert.ok(content.text.includes('No cambia tu contraseña de Google'))
  assert.ok(content.html.includes('/activar#token=' + value))
  assert.equal(f.accounts.forGoogle('google-password-subject'), null)
  await f.accounts.activate(value, 'abcdefgh')
  const local = (await f.accounts.login('google-password@example.test', 'abcdefgh'))!
  const google = f.accounts.forGoogle('google-password-subject')!
  assert.equal(local.id, f.receipt.id); assert.equal(local.id, google.id); assert.equal(local.publicId, google.publicId)
  assert.equal(f.accounts.forGoogle('google-password-subject')!.id, google.id)
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM requests').get()!.n, 1)
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM student_accounts').get()!.n, 1)
  await assert.rejects(f.accounts.activate(value, 'ijklmnop'), /enlace/)
  assert.ok(await f.accounts.login('google-password@example.test', 'abcdefgh'))
})

test('Google: el enlace solo funciona tras aceptación del correo; si falla el correo, exige crear contraseña al entrar con Google', async t => {
  let release!: () => void
  const sent: AccountMail[] = [], f = fixture(async m => { sent.push(m); await new Promise<void>(resolve => { release = resolve }) })
  t.after(f.close)
  const delivery = f.mail.deliverPending(), value = token(sent[0]!)
  await assert.rejects(f.accounts.activate(value, 'abcdefgh'), /enlace/)
  release(); await delivery
  await f.accounts.activate(value, 'abcdefgh')
  const failed = fixture(async () => { throw Error('Fallo privado de proveedor') })
  t.after(failed.close)
  await failed.mail.deliverPending()
  assert.equal(failed.db.prepare('SELECT count(*) AS n FROM student_invitations').get()!.n, 0)
  assert.equal(failed.accounts.forGoogle('google-password-subject'), null)
  await failed.accounts.createGooglePassword('google-password-subject', 'abcdefgh', () => true)
  assert.ok(failed.accounts.forGoogle('google-password-subject'))
  assert.equal(failed.mail.forStudent(failed.receipt.id).delivery!.state, 'failed')
})

test('Google: reenviar aprobación revoca el enlace anterior; suspender revoca el nuevo', async t => {
  const sent: AccountMail[] = [], f = fixture(async m => { sent.push(m) })
  t.after(f.close)
  await f.mail.deliverPending()
  const old = token(sent[0]!)
  f.db.prepare('UPDATE account_emails SET created_at=created_at-61000').run()
  f.mail.resend(f.receipt.id, f.repo.students()[0]!.revision, f.actor)
  await assert.rejects(f.accounts.activate(old, 'abcdefgh'), /enlace/)
  await f.mail.deliverPending()
  const next = token(sent[1]!)
  assert.notEqual(old, next)
  f.repo.setStudentStatus(f.receipt.id, f.repo.students()[0]!.revision, 'suspendido', f.actor)
  await assert.rejects(f.accounts.activate(next, 'abcdefgh'), /enlace/)
  f.repo.setStudentStatus(f.receipt.id, f.repo.students()[0]!.revision, 'activo', f.actor)
  await assert.rejects(f.accounts.activate(next, 'abcdefgh'), /enlace/)
  assert.equal(await f.accounts.login('google-password@example.test', 'abcdefgh'), null)
})

test('Google: contenido rechaza enlaces de contraseña ajenos, manipulados o de otro propósito', () => {
  const mail: AccountMail = { kind: 'google-approved', to: 'google@example.test', path: '/login', expiresAt: new Date(Date.now() + 3600000).toISOString() }
  for (const passwordPath of ['https://other.example.test/activar#token=' + 'a'.repeat(64), '/recuperar#token=' + 'a'.repeat(64), '/activar#token=mal', '/activar#token=' + 'a'.repeat(64) + '&extra=1']) {
    assert.throws(() => accountEmailContent({ ...mail, passwordPath }, 'https://cai.example.test'))
  }
})

test('Google: no crea contraseña sin aprobación ni con identidad revocada; no revive sesiones antiguas', async t => {
  const f = fixture(async () => {})
  t.after(f.close)
  f.db.prepare('INSERT INTO student_sessions VALUES (?,?,?)').run('a'.repeat(64), f.id, Date.now() + 3600000)
  await assert.rejects(f.accounts.createGooglePassword('other-subject', 'abcdefgh', () => true), /aprobar/)
  await assert.rejects(f.accounts.createGooglePassword('google-password-subject', 'abcdefgh', () => false), /Google/)
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM student_accounts').get()!.n, 0)
  await f.accounts.createGooglePassword('google-password-subject', 'abcdefgh', () => true)
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM student_sessions').get()!.n, 0)
  await assert.rejects(f.accounts.createGooglePassword('google-password-subject', 'ijklmnop', () => true), /configurada/)
  assert.ok(await f.accounts.login('google-password@example.test', 'abcdefgh'))
  assert.equal(await f.accounts.login('google-password@example.test', 'ijklmnop'), null)
})

test('Google: crear contraseña exige una solicitud aún aprobada y activa', async t => {
  const f = fixture(async () => {})
  t.after(f.close)
  f.repo.setStudentStatus(f.receipt.id, f.repo.students()[0]!.revision, 'suspendido', f.actor)
  await assert.rejects(f.accounts.createGooglePassword('google-password-subject', 'abcdefgh', () => true), /aprobar/)
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM student_accounts').get()!.n, 0)
})

test('Google: suspender y reactivar durante el hash invalida la creación iniciada', async t => {
  const f = fixture(async () => {})
  t.after(f.close)
  const creating = f.accounts.createGooglePassword('google-password-subject', 'abcdefgh', () => true)
  f.repo.setStudentStatus(f.receipt.id, f.repo.students()[0]!.revision, 'suspendido', f.actor)
  f.repo.setStudentStatus(f.receipt.id, f.repo.students()[0]!.revision, 'activo', f.actor)
  await assert.rejects(creating, /cuenta cambió/)
  assert.equal(f.db.prepare('SELECT count(*) AS n FROM student_accounts').get()!.n, 0)
})
