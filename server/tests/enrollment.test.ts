import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { createApplication } from '../app.ts'
import { accessRepository } from '../access-repository.ts'
import { validateSubmission } from '../validation.ts'
import { hashPassword } from '../auth.ts'
import type { Classmate, GroupMember } from '../contracts.ts'

test('Directorio de inscripción: clases reales, acceso privado y comunidad común', async t => {
  const root = resolve('.local/tests'); await mkdir(root, { recursive: true })
  const directory = await mkdtemp(join(root, 'enrollment-'))
  const app = createApplication(join(directory, 'fixture.sqlite'))
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  const base = 'http://127.0.0.1:' + (app.server.address() as { port: number }).port
  t.after(() => new Promise<void>(done => app.server.close(() => done())))
  const hash = await hashPassword('Clave ficticia de matrícula 2026')
  const actor = Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Prueba',?,'admin')").run(hash).lastInsertRowid)
  const ids: Record<string, number> = {}
  for (const [name, className] of [['Alba', 'Inglés'], ['Bruno', 'Francés'], ['Celia', 'Español'], ['Dalia', 'Inglés'], ['Pendiente', 'Francés'], ['Suspendida', 'Español']] as const) {
    const repo = accessRepository(app.db), receipt = repo.submit(validateSubmission({ className, firstName: name, lastName: 'Apellido privado', birthDate: '2000-01-01', email: name.toLowerCase() + '@example.test', displayName: name, avatarColor: '#BC4833', visibility: 'privado', message: 'Nota privada', acceptRules: true, acceptPrivacy: false }), randomUUID())
    const id = Number(receipt.id.slice(4)); ids[name] = id
    if (name !== 'Pendiente') repo.decide(receipt.id, 1, 'approve', actor)
    if (name === 'Alba' || name === 'Bruno') app.db.prepare('INSERT INTO student_accounts VALUES (?,?,?)').run(id, hash, new Date().toISOString())
  }
  app.db.prepare("UPDATE students SET status='suspendido' WHERE request_id=?").run(ids.Suspendida!)
  // Registro histórico: no inferir la clase a partir de un grupo, un horario o un nombre ambiguo.
  const old = JSON.parse(String(app.db.prepare('SELECT payload FROM requests WHERE id=?').get(ids.Dalia!)!.payload))
  delete old.className; old.program = 'Programa anterior'; old.group = 'Horario privado'
  app.db.prepare('UPDATE requests SET payload=? WHERE id=?').run(JSON.stringify(old), ids.Dalia!)
  // Compatibilidad: el nombre de programa ya normalizado también identifica la clase.
  const french = JSON.parse(String(app.db.prepare('SELECT payload FROM requests WHERE id=?').get(ids.Bruno!)!.payload))
  delete french.className
  app.db.prepare('UPDATE requests SET payload=? WHERE id=?').run(JSON.stringify(french), ids.Bruno!)
  const cookies: Record<string, string> = {}
  const call = (route: string, name = '') => fetch(base + '/api/local' + route, { headers: { Cookie: cookies[name] ?? '' } })
  for (const name of ['Alba', 'Bruno']) {
    const response = await fetch(base + '/api/local/student/login', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: name.toLowerCase() + '@example.test', password: 'Clave ficticia de matrícula 2026' }) })
    assert.equal(response.status, 200); cookies[name] = response.headers.getSetCookie().at(-1)!.split(';')[0]!
  }
  await t.test('requiere una sesión de alumno', async () => { assert.equal((await call('/student/classmates')).status, 401) })
  let members: Classmate[] = []
  await t.test('incluye las tres clases y aprobados sin contraseña; excluye pendientes y suspendidos', async () => {
    const response = await call('/student/classmates', 'Alba'); assert.equal(response.status, 200)
    members = (await response.json() as { members: Classmate[] }).members
    assert.deepEqual(members.map(item => item.displayName).sort(), ['Alba', 'Bruno', 'Celia', 'Dalia'])
    assert.equal(members.find(item => item.displayName === 'Alba')!.className, 'Inglés')
    assert.equal(members.find(item => item.displayName === 'Bruno')!.className, 'Francés')
    assert.equal(members.find(item => item.displayName === 'Celia')!.className, 'Español')
    assert.equal(members.find(item => item.displayName === 'Dalia')!.className, null)
  })
  await t.test('solo alias, apariencia, clase e ID público; no expone expediente o contactos', () => {
    for (const member of members) {
      assert.deepEqual(Object.keys(member).sort(), ['avatarColor', 'className', 'displayName', 'id', 'joinedAt'])
      assert.match(member.id, /^[a-f0-9-]{36}$/)
    }
    const source = JSON.stringify(members)
    for (const value of ['Apellido privado', '@example.test', '2000-01-01', 'Nota privada', 'Horario privado', 'Programa anterior', 'CAI-']) assert.ok(!source.includes(value), value)
  })
  await t.test('las clases ven el mismo directorio y el contrato común no cambia', async () => {
    assert.deepEqual((await (await call('/student/classmates', 'Bruno')).json() as { members: Classmate[] }).members, members)
    const common = (await (await call('/student/group', 'Alba')).json() as { members: GroupMember[] }).members
    assert.deepEqual(common.map(member => member.id), members.map(member => member.id))
    assert.ok(common.every(member => !Object.hasOwn(member, 'className')))
  })
  await t.test('al suspender al titular, el acceso al directorio se revoca', async () => {
    app.db.prepare("UPDATE students SET status='suspendido' WHERE request_id=?").run(ids.Alba!)
    assert.equal((await call('/student/classmates', 'Alba')).status, 401)
  })
})
