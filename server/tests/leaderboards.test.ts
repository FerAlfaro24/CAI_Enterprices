import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { createApplication } from '../app.ts'
import { accessRepository } from '../access-repository.ts'
import { studentAccounts } from '../student-accounts.ts'
import { challengesRepository } from '../challenges.ts'
import { leaderboardPeriods, leaderboardsRepository } from '../leaderboards.ts'
import { validateSubmission } from '../validation.ts'
import { hashPassword } from '../auth.ts'
import type { LeaderboardsSnapshot, StudentUser } from '../contracts.ts'

test('Periodos del Top: lunes y mes por calendario de Ciudad de México', () => {
  const sunday = leaderboardPeriods(new Date('2026-11-30T05:59:59.999Z'))
  assert.equal(sunday.day, '2026-11-29'); assert.deepEqual(sunday.week, { start: '2026-11-23', end: '2026-11-30' })
  const monday = leaderboardPeriods(new Date('2026-11-30T06:00:00.000Z'))
  assert.equal(monday.day, '2026-11-30'); assert.deepEqual(monday.week, { start: '2026-11-30', end: '2026-12-07' })
  assert.deepEqual(leaderboardPeriods(new Date('2026-12-01T05:59:59.999Z')).month, { start: '2026-11-01', end: '2026-12-01' })
  assert.deepEqual(leaderboardPeriods(new Date('2026-12-01T06:00:00.000Z')).month, { start: '2026-12-01', end: '2027-01-01' })
  assert.deepEqual(leaderboardPeriods(new Date('2028-02-29T18:00:00.000Z')).month, { start: '2028-02-01', end: '2028-03-01' })
})

test('Top de Retos: puntos oficiales, privacidad, límite y periodos', async t => {
  const root = resolve('.local/tests'); await mkdir(root, { recursive: true })
  const directory = await mkdtemp(join(root, 'leaderboards-'))
  let time = new Date('2026-11-28T18:00:00.000Z')
  const app = createApplication(join(directory, 'fixture.sqlite'), {}, { challengeClock: () => time })
  const password = 'Contraseña ficticia exclusivamente para Top', hash = await hashPassword(password)
  const admin = Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('top-admin@example.test','Prueba',?,'admin')").run(hash).lastInsertRowid)
  const users: StudentUser[] = [], cookies: string[] = []
  const accounts = studentAccounts(app.db), challenges = challengesRepository(app.db, () => time), tops = leaderboardsRepository(app.db, () => time)
  for (let index = 0; index < 17; index++) {
    const receipt = accessRepository(app.db).submit(validateSubmission({ className: index % 2 ? 'Francés' : 'Inglés', firstName: 'Privado', lastName: 'No publicar', birthDate: '2000-01-01', email: `top-${index}@example.test`, displayName: `Participante ${index}`, avatarColor: '#1f56d6', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: false }), randomUUID())
    accessRepository(app.db).decide(receipt.id, 1, 'approve', admin)
    app.db.prepare('INSERT INTO student_accounts VALUES (?,?,?)').run(Number(receipt.id.slice(4)), hash, new Date().toISOString())
    const user = (await accounts.login(`top-${index}@example.test`, password))!
    users.push(user); cookies.push(accounts.start(user).split(';')[0]!)
  }
  const answer = (index: number, day: string, correct = true, slot = 0) => {
    time = new Date(day + 'T18:00:00.000Z')
    const user = users[index]!, q = challenges.snapshot(user).items[slot]!
    const content = JSON.parse(String(app.db.prepare('SELECT content_json FROM daily_challenges WHERE id=?').get(Number(q.id.slice(2)))!.content_json))
    const key = randomUUID(), data = { revision: q.revision, answerIndex: correct ? content.correctIndex : (content.correctIndex + 1) % q.options.length }
    const result = challenges.answer(user, q.id, data, key)
    assert.deepEqual(challenges.answer(user, q.id, data, key), result)
  }
  answer(0, '2026-11-28', false)
  for (let index = 1; index <= 15; index++) answer(index, '2026-11-28')
  answer(1, '2026-11-24'); answer(2, '2026-11-10'); answer(3, '2026-10-20'); answer(4, '2026-11-22')
  app.db.prepare("UPDATE students SET status='suspendido' WHERE request_id=?").run(Number(users[13]!.id.slice(4)))
  app.db.prepare('INSERT INTO student_restrictions(student_id,admin_id,reason,created_at) VALUES (?,?,?,?)').run(Number(users[14]!.id.slice(4)), admin, 'Sanción exclusivamente ficticia', new Date().toISOString())
  app.db.prepare("UPDATE requests SET status='rechazada' WHERE id=?").run(Number(users[15]!.id.slice(4)))
  time = new Date('2026-11-28T18:00:00.000Z')
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  t.after(() => new Promise<void>((done, fail) => app.server.close(error => error ? fail(error) : done())))
  const address = app.server.address(); assert.ok(address && typeof address === 'object')
  const base = `http://127.0.0.1:${address.port}`
  const call = (cookie = cookies[0], suffix = '', method = 'GET') => fetch(base + '/api/local/student/leaderboards' + suffix, { method, headers: { Cookie: cookie ?? '', Origin: base } })

  await t.test('requiere sesión de alumno y no admite operaciones de puntuación', async () => {
    assert.equal((await call('')).status, 401)
    const adminResponse = await fetch(base + '/api/local/auth/login', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'top-admin@example.test', password }) })
    const adminCookie = adminResponse.headers.getSetCookie().at(-1)!.split(';')[0]!
    assert.equal((await call(adminCookie)).status, 401)
    assert.equal((await call(cookies[0], '', 'POST')).status, 404)
    const value = await (await call(cookies[0], '?points=999999&studentId=otro')).json() as LeaderboardsSnapshot
    assert.equal(value.global.me.points, 5)
  })
  await t.test('tres periodos distintos, todas las clases y solo los diez primeros', async () => {
    const result = await (await call()).json() as LeaderboardsSnapshot
    assert.equal(result.timeZone, 'America/Mexico_City')
    assert.equal(result.week.startDay, '2026-11-23'); assert.equal(result.month.startDay, '2026-11-01'); assert.equal(result.global.startDay, null)
    for (const period of [result.week, result.month, result.global]) { assert.equal(period.entries.length, 10); assert.equal(period.participants, 13); assert.equal(period.me.rank, 13); assert.equal(period.me.points, 5) }
    assert.equal(result.week.entries[0]!.points, 30)
    assert.equal(result.week.entries.filter(e => e.rank === 1).length, 1)
    assert.equal(result.month.entries.filter(e => e.rank === 1).length, 3)
    assert.equal(result.global.entries.filter(e => e.rank === 1).length, 4)
    assert.ok(result.week.entries.some(e => e.member.id === users[1]!.publicId))
    assert.ok(result.week.entries.some(e => e.member.id === users[2]!.publicId))
    assert.equal(result.global.me.points, challenges.snapshot(users[0]!).progress.points)
  })
  await t.test('empates comparten puesto, corte estable y sin respuestas ni identidad privada', () => {
    const first = tops.snapshot(users[0]!), second = tops.snapshot(users[0]!)
    assert.deepEqual(first, second)
    assert.deepEqual(first.month.entries.slice(0, 4).map(e => e.rank), [1, 1, 1, 4])
    assert.ok(first.month.entries.slice(0, 3).every(e => e.tied))
    const json = JSON.stringify(first)
    for (const secret of ['No publicar', '@example.test', 'birthDate', 'correctIndex', 'answerIndex', 'student_id', users[0]!.id]) assert.ok(!json.includes(secret))
  })
  await t.test('usuarios sin puntos no rellenan el Top y sanciones/suspensiones no aparecen', async () => {
    const zero = tops.snapshot(users[16]!)
    assert.equal(zero.week.me.rank, null); assert.equal(zero.week.me.points, 0)
    for (const index of [13, 14, 15]) {
      assert.ok(!zero.global.entries.some(entry => entry.member.id === users[index]!.publicId))
      assert.equal((await call(cookies[index])).status, 401)
    }
  })
  await t.test('ignora intentos futuros y el cambio de periodo conserva todo el historial', () => {
    answer(1, '2026-11-29')
    time = new Date('2026-11-28T18:00:00.000Z')
    assert.equal(tops.snapshot(users[1]!).week.me.points, 30)
    const count = app.db.prepare('SELECT count(*) AS n FROM challenge_attempts').get()!.n
    time = new Date('2026-12-01T06:00:00.000Z')
    const december = tops.snapshot(users[0]!)
    assert.equal(december.month.entries.length, 0); assert.equal(december.week.entries.length, 0)
    assert.equal(december.global.me.points, 5)
    assert.equal(app.db.prepare('SELECT count(*) AS n FROM challenge_attempts').get()!.n, count)
    assert.equal(app.db.prepare('SELECT max(version) AS n FROM migrations').get()!.n, 25)
  })
})
