import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { createApplication } from '../app.ts'
import { accessRepository } from '../access-repository.ts'
import { hashPassword } from '../auth.ts'
import { validateSubmission } from '../validation.ts'
import { studentProfiles } from '../public-profiles.ts'
import { backupLocalDatabase } from '../backup.ts'
import { verifyLocalBackup } from '../verify-backup.ts'
import type { SocialProfile, StudentProfile, StudentUser } from '../contracts.ts'

test('Fotos de perfil persistentes: autorización, imágenes y edición atómica', async t => {
  const root = resolve('.local/tests'); await mkdir(root, { recursive: true })
  const directory = await mkdtemp(join(root, 'profile-media-')), database = join(directory, 'fixture.sqlite')
  let app = createApplication(database), base = ''
  const listen = async () => { app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening'); const address = app.server.address(); assert.ok(address && typeof address === 'object'); base = `http://127.0.0.1:${address.port}` }
  const close = () => new Promise<void>((done, fail) => app.server.close(error => error ? fail(error) : done()))
  await listen(); t.after(async () => { if (app.server.listening) await close() })
  assert.deepEqual(await (await fetch(base + '/api/local/ready')).json(), { status: 'ok', schema: 25 })
  const password = 'Contraseña exclusivamente ficticia 2026', hash = await hashPassword(password)
  const admin = Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Prueba',?,'admin')").run(hash).lastInsertRowid)
  const ids: number[] = [], cookies: string[] = []
  for (let i = 0; i < 2; i++) {
    const r = accessRepository(app.db).submit(validateSubmission({ className: 'Inglés', firstName: 'Alumno', lastName: 'Privado', birthDate: '2000-01-01', email: `profile-${i}@example.test`, displayName: 'Alumno P.', avatarColor: '#1f56d6', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: false }), randomUUID())
    accessRepository(app.db).decide(r.id, 1, 'approve', admin)
    ids.push(Number(r.id.slice(4))); app.db.prepare('INSERT INTO student_accounts VALUES (?,?,?)').run(ids[i]!, hash, new Date().toISOString())
    const response = await fetch(base + '/api/local/student/login', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: `profile-${i}@example.test`, password }) })
    cookies.push(response.headers.getSetCookie().at(-1)!.split(';')[0]!)
  }
  const call = (path: string, method = 'GET', value?: unknown, actor = 0, origin = base) => fetch(base + path, { method, headers: { Origin: origin, Cookie: cookies[actor] ?? '', ...(value === undefined ? {} : { 'Content-Type': 'application/json' }) }, body: value === undefined ? undefined : JSON.stringify(value) })
  const profile = async () => (await (await call('/api/local/student/profile')).json() as { profile: StudentProfile }).profile
  const user = (await (await call('/api/local/student/me')).json() as { user: StudentUser }).user
  const image = await sharp({ create: { width: 320, height: 240, channels: 3, background: '#fe8866' } }).jpeg().withMetadata().toBuffer()
  const data = 'data:image/jpeg;base64,' + image.toString('base64')
  let saved: StudentProfile
  await t.test('guarda apodo, avatar y portada sin alterar el nombre del expediente; reintento único', async () => {
    const before = String(app.db.prepare('SELECT payload FROM requests WHERE id=?').get(ids[0]!)!.payload)
    const p = await profile(), draft = { revision: p.revision, displayName: 'Estrella viajera', avatarColor: p.avatarColor, avatar: data, cover: data }
    const response = await call('/api/local/student/profile', 'PATCH', draft); assert.equal(response.status, 200)
    saved = (await response.json() as { profile: StudentProfile }).profile
    assert.equal(saved.displayName, draft.displayName); assert.ok(saved.avatarPath); assert.ok(saved.coverPath)
    assert.equal((await call('/api/local/student/profile', 'PATCH', draft)).status, 200)
    assert.equal(app.db.prepare('SELECT count(*) AS n FROM profile_images').get()!.n, 2)
    assert.equal(app.db.prepare("SELECT count(*) AS n FROM audit_log WHERE action='student.profile_updated'").get()!.n, 1)
    const old = JSON.parse(before), current = JSON.parse(String(app.db.prepare('SELECT payload FROM requests WHERE id=?').get(ids[0]!)!.payload))
    assert.deepEqual(current, { ...old, displayName: draft.displayName })
  })
  await t.test('solo usuarios aprobados ven imágenes WebP sin metadatos; URL anterior no es pública', async () => {
    assert.equal((await call(saved.avatarPath!, 'GET', undefined, -1)).status, 401)
    for (const [path, width, height] of [[saved.avatarPath!, 512, 512], [saved.coverPath!, 1600, 600]] as const) {
      const response = await call(path, 'GET', undefined, 1)
      assert.equal(response.status, 200); assert.match(response.headers.get('cache-control')!, /private.*no-store/)
      const meta = await sharp(Buffer.from(await response.arrayBuffer())).metadata()
      assert.equal(meta.format, 'webp'); assert.equal(meta.width, width); assert.equal(meta.height, height); assert.equal(meta.exif, undefined)
    }
    const social = await (await call('/api/local/student/members/' + user.publicId, 'GET', undefined, 1)).json() as SocialProfile
    assert.equal(social.member.avatarPath, saved.avatarPath); assert.equal(social.member.coverPath, saved.coverPath)
    assert.ok(!JSON.stringify(social).includes('Alumno Privado')); assert.ok(!JSON.stringify(social).includes('@example.test'))
    const directory = await (await call('/api/local/student/group', 'GET', undefined, 1)).json()
    assert.ok(JSON.stringify(directory).includes(saved.avatarPath!))
  })
  await t.test('rechaza origen, otro propietario, SVG, archivo falseado y cambios parciales', async () => {
    const p = await profile(), draft = { revision: p.revision, displayName: 'No guardar', avatarColor: p.avatarColor }
    assert.equal((await call('/api/local/student/profile', 'PATCH', draft, 0, 'https://other.example')).status, 403)
    for (const extra of [{ requestId: ids[1] }, { avatar: 'data:image/svg+xml;base64,PHN2Zy8+' }, { avatar: 'data:image/png;base64,' + image.toString('base64') }, { avatar: data, cover: 1 }]) assert.equal((await call('/api/local/student/profile', 'PATCH', { ...draft, ...extra })).status, 400)
    assert.deepEqual(await profile(), p)
    await assert.rejects(studentProfiles(app.db).update(user, { ...draft, avatar: data }, () => false), { status: 401 })
    assert.deepEqual(await profile(), p)
    assert.equal((await call('/api/local/student/profile', 'PATCH', { ...draft, revision: p.revision - 1, avatar: null })).status, 409)
    assert.deepEqual(await profile(), p)
  })
  await t.test('respaldo y reinicio conservan las fotos; eliminarlas invalida las URLs', async () => {
    const before = await profile(), copy = await backupLocalDatabase(database, join(directory, 'copies'))
    assert.equal((await verifyLocalBackup(copy)).schema, 25)
    await close(); app = createApplication(database); await listen()
    assert.deepEqual(await profile(), before)
    assert.equal((await call(saved.coverPath!)).status, 200)
    assert.equal((await call('/api/local/student/profile', 'PATCH', { revision: before.revision, displayName: before.displayName, avatarColor: before.avatarColor, avatar: null, cover: null })).status, 200)
    assert.equal((await call(saved.avatarPath!, 'GET', undefined, 1)).status, 404)
    assert.equal(app.db.prepare('SELECT count(*) AS n FROM profile_images').get()!.n, 0)
  })
})
