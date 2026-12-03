import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, readdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { once } from 'node:events'
import { DatabaseSync } from 'node:sqlite'
import sharp from 'sharp'
import { createApplication } from '../app.ts'
import { hashPassword } from '../auth.ts'
import { accessRepository } from '../access-repository.ts'
import { studentAccounts } from '../student-accounts.ts'
import { validateSubmission } from '../validation.ts'
import { learningRepository } from '../learning.ts'
import { learningRecommendations } from '../learning-recommendations.ts'
import { publications } from '../publications.ts'
import { badgesRepository } from '../badges.ts'
import { prepareProductionDatabase, checkProductionDatabase } from '../production-storage.ts'
import { readRuntimeConfig } from '../runtime-config.ts'
import { upgradeLearningCollectionAtStart } from '../upgrade-learning-collection.ts'
import { verifyLocalBackup } from '../verify-backup.ts'
import type { LearningDraft, StudentUser, LearningAchievement, LearningRecommendation } from '../contracts.ts'

test('Colección: metadatos, guardados únicos y conversión privada con portada autorizada', async t => {
  await mkdir(resolve('.local/tests'), { recursive: true })
  const dir = await mkdtemp(resolve('.local/tests/learning-collection-')), app = createApplication(join(dir, 'fixture.sqlite')), db = app.db
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  t.after(() => new Promise<void>(done => { app.server.close(() => done()); app.server.closeAllConnections() }))
  const address = app.server.address(); assert.ok(address && typeof address === 'object'); const base = `http://127.0.0.1:${address.port}/api/local`
  const password = 'Clave ficticia de colección2026', hash = await hashPassword(password)
  const admin = Number(db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Prueba',?,'admin')").run(hash).lastInsertRowid)
  const users: StudentUser[] = [], cookies: string[] = []
  for (const name of ['alice', 'bob', 'carol']) {
    const receipt = accessRepository(db).submit(validateSubmission({ className: 'Inglés', firstName: name, lastName: 'Prueba', birthDate: '2000-01-01', email: name + '@example.test', displayName: name, avatarColor: '#8B624A', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: false }), randomUUID())
    accessRepository(db).decide(receipt.id, 1, 'approve', admin)
    db.prepare('INSERT INTO student_accounts VALUES (?,?,?)').run(Number(receipt.id.slice(4)), hash, new Date().toISOString())
    users.push((await studentAccounts(db).login(name + '@example.test', password))!)
    const response = await fetch(base + '/student/login', { method: 'POST', headers: { Origin: base.slice(0, -10), 'Content-Type': 'application/json' }, body: JSON.stringify({ email: name + '@example.test', password }) })
    assert.equal(response.status, 200); cookies.push(response.headers.getSetCookie().at(-1)!.split(';')[0]!)
  }
  const [alice, bob, carol] = users as [StudentUser, StudentUser, StudentUser], repo = learningRepository(db), recs = learningRecommendations(db), posts = publications(db)
  const png = await sharp({ create: { width: 32, height: 42, channels: 3, background: '#D26747' } }).png().toBuffer()
  const draft: LearningDraft = { category: 'music', title: 'Here Comes the Sun', practice: 'Entendí una frase escuchando. My own learning.', expression: 'Here comes', example: '', state: 'completed', details: { creator: 'The Beatles', practiceModes: ['Escuché', 'Canté'], recommendation: 'Para una mañana tranquila.' }, images: [{ data: 'data:image/png;base64,' + png.toString('base64') }] }
  let source: LearningAchievement, publication = ''
  const call = (path: string, who = 1, method = 'GET', data?: unknown) => fetch(base + path, { method, headers: { Origin: base.slice(0, -10), ...(who >= 0 ? { Cookie: cookies[who]! } : {}), ...(data ? { 'Content-Type': 'application/json' } : {}) }, body: data ? JSON.stringify(data) : undefined })
  await t.test('datos opcionales privados, españoles/ingleses; límites y claves estrictas', async () => {
    source = await repo.save(alice, null, draft, randomUUID(), () => true)
    assert.equal(source.details?.creator, 'The Beatles'); assert.equal(posts.feed(bob).length, 0); assert.equal(recs.discover(bob).items.length, 0)
    assert.equal(badgesRepository(db).snapshot(alice).grants.length, 0)
    await assert.rejects(repo.save(alice, null, { ...draft, details: { creator: 'a'.repeat(201) } }, randomUUID(), () => true), { status: 400 })
    await assert.rejects(repo.save(alice, null, { ...draft, details: { unknown: 'privado' } }, randomUUID(), () => true), { status: 400 })
    await assert.rejects(repo.save(alice, null, { ...draft, details: { practiceModes: ['Escuché', 'Escuché'] } }, randomUUID(), () => true), { status: 400 })
    await assert.rejects(repo.save(alice, null, { ...draft, category: 'reading' }, randomUUID(), () => true), { status: 400 })
  })
  await t.test('revisión previa a descubrimiento, tarjeta sin origen/motivos privados', () => {
    source = repo.submit(alice, source.id, { revision: source.revision, share: true, confirmed: true }); publication = source.publication!.id
    assert.equal(recs.discover(bob).items.length, 0); assert.throws(() => recs.set(bob, publication, { saved: true }), { status: 404 })
    posts.decide(publication, 1, 'approve', admin, 'Motivo estrictamente privado.', true)
    const card = recs.available(bob, publication)
    assert.equal(card.post.learningCard?.details.creator, 'The Beatles'); assert.equal(card.interested, 0)
    assert.ok(!JSON.stringify(card).includes('Motivo estrictamente')); assert.ok(!JSON.stringify(card).includes('originPublicationId'))
  })
  await t.test('Me interesa es único, reversible, sin puntos/logros ni identidades públicas', async () => {
    recs.set(bob, publication, { saved: true }); recs.set(bob, publication, { saved: true }); recs.set(carol, publication, { saved: true })
    assert.equal(recs.available(bob, publication).interested, 2); assert.equal(recs.list(bob).items.length, 1); assert.equal(repo.mine(bob).items.length, 0)
    recs.set(carol, publication, { saved: false }); assert.equal(recs.available(bob, publication).interested, 1)
    const response = await call('/learning-saved/' + publication); assert.equal(response.status, 401) // administración sin sesión administrativa
    assert.equal((await call('/student/learning-saved', -1)).status, 401)
    const result = await (await call('/student/learning-saved/' + publication)).json() as LearningRecommendation
    assert.equal(result.interested, 1); assert.ok(!JSON.stringify(result).includes('bob@example')); assert.ok(!Object.hasOwn(result, 'users'))
    assert.equal((await call('/student/learning-saved/' + publication, 1, 'PATCH', { saved: false })).status, 200)
    assert.equal((await call('/student/learning-saved/' + publication, 1, 'PATCH', { saved: true })).status, 200)
  })
  let converted: LearningAchievement
  await t.test('precarga solo obra/artista/portada; borrador conserva el pendiente', async () => {
    const value = recs.prefill(bob, publication)
    assert.equal(value.title, draft.title); assert.deepEqual(value.details, { creator: 'The Beatles' }); assert.ok(!('practice' in value)); assert.ok(!('expression' in value))
    assert.throws(() => recs.prefill(carol, publication), { status: 409 })
    converted = await repo.save(bob, null, { ...draft, practice: '', expression: '', details: value.details, state: 'draft', originPublicationId: publication, images: value.images.map(image => ({ sourceImageId: image.id })) }, randomUUID(), () => true)
    assert.equal(recs.list(bob).items.length, 1); assert.equal(converted.originPublicationId, publication); assert.equal(converted.practice, '')
    assert.notEqual(converted.images[0]!.id, source.images[0]!.id)
    assert.ok(repo.image(converted.images[0]!.id, bob, false)); assert.throws(() => repo.image(converted.images[0]!.id, alice, false), { status: 404 })
  })
  await t.test('error/sesión perdida conservan pendiente; completar lo retira atómicamente y reintentar no duplica', async () => {
    await assert.rejects(repo.save(bob, null, { ...draft, originPublicationId: publication }, randomUUID(), () => false), { status: 401 })
    assert.equal(recs.list(bob).items.length, 1)
    const key = randomUUID(), value = { ...draft, practice: 'Mi aprendizaje nuevo, no el de Alice.', details: converted.details, originPublicationId: publication, images: converted.images.map(image => ({ id: image.id })), revision: converted.revision }
    const saved = await repo.save(bob, converted.id, value, key, () => true), repeated = await repo.save(bob, converted.id, value, key, () => true)
    assert.equal(saved.id, repeated.id); assert.equal(saved.publication, null); assert.equal(saved.originPublicationId, undefined)
    assert.equal(recs.list(bob).items.length, 0); assert.equal(recs.available(bob, publication).interested, 0); assert.equal(repo.mine(bob).items.length, 1)
    assert.equal(saved.practice, value.practice)
  })
  await t.test('solo portada de la fuente guardada, categoría correcta y sesión actual', async () => {
    recs.set(carol, publication, { saved: true })
    await assert.rejects(repo.save(carol, null, { ...draft, originPublicationId: publication, images: [{ sourceImageId: converted.images[0]!.id }] }, randomUUID(), () => true), { status: 404 })
    await assert.rejects(repo.save(carol, null, { ...draft, category: 'screen', details: {}, originPublicationId: publication }, randomUUID(), () => true), { status: 400 })
    assert.equal(recs.list(carol).items.length, 1)
  })
  await t.test('retirada: desaparece descubrimiento, no filtra título/imagen/reflexión y permite quitar pendiente', async () => {
    const current = posts.mine(alice).find(post => post.id === publication)!
    posts.withdraw(alice, publication, current.revision)
    assert.equal(recs.discover(carol).items.length, 0); assert.equal(recs.list(carol).items[0]!.recommendation, null)
    assert.ok(!JSON.stringify(recs.list(carol)).includes(draft.title)); assert.throws(() => recs.prefill(carol, publication), { status: 404 })
    await assert.rejects(repo.save(carol, null, { ...draft, originPublicationId: publication }, randomUUID(), () => true), { status: 404 })
    assert.equal((await call('/student/learning-saved/' + publication + '/prefill', 2)).status, 404)
    recs.set(carol, publication, { saved: false }); assert.equal(recs.list(carol).items.length, 0)
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), [])
  })
})

test('Actualización26→27 respaldada y limitada al piloto: datos anteriores e idempotencia', async () => {
  await mkdir(resolve('.local/tests'), { recursive: true }); const dir = await mkdtemp(resolve('.local/tests/learning-upgrade-')), data = join(dir, 'data'), code = join(dir, 'code'); await mkdir(data); await mkdir(code)
  const origin = 'https://cai-piloto-production.up.railway.app', config = readRuntimeConfig({ NODE_ENV: 'production', CAI_PUBLIC_ORIGIN: origin, CAI_TRUST_PROXY: 'loopback', CAI_DATA_DIR: data }, code)
  await prepareProductionDatabase(config, 'admin@example.test', 'Clave de prueba de migración2026')
  const db = new DatabaseSync(config.databasePath), previous = db.prepare('SELECT * FROM admin_users').all()
  db.exec('DROP TABLE learning_saved; DROP TABLE learning_details; DELETE FROM migrations WHERE version=27'); db.close()
  checkProductionDatabase(config, 26)
  assert.equal(await upgradeLearningCollectionAtStart(config), undefined)
  await assert.rejects(upgradeLearningCollectionAtStart(config, { confirmed: true, origin: 'https://otro.example.test' }))
  const result = await upgradeLearningCollectionAtStart(config, { confirmed: true, origin }); assert.equal(result?.schema, 27)
  assert.equal((await verifyLocalBackup(join(data, 'backups', result!.backupFile))).schema, 26)
  checkProductionDatabase(config)
  const after = new DatabaseSync(config.databasePath); assert.deepEqual(after.prepare('SELECT * FROM admin_users').all(), previous); after.close()
  assert.equal(await upgradeLearningCollectionAtStart(config, { confirmed: true, origin }), undefined)
  assert.equal((await readdir(join(data, 'backups'))).filter(name => name.endsWith('.sqlite')).length, 1)
})
