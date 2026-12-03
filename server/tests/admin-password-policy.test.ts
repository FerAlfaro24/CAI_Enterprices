import assert from 'node:assert/strict'
import test from 'node:test'
import { once } from 'node:events'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import type { IncomingMessage } from 'node:http'
import { randomUUID } from 'node:crypto'
import { createApplication } from '../app.ts'
import { authRepository, hashPassword } from '../auth.ts'
import { adminRecovery } from '../admin-recovery.ts'
import { adminTeam } from '../admin-team.ts'
import { isValidAdminPassword } from '../../shared/admin-password.ts'
import { readRuntimeConfig } from '../runtime-config.ts'
import { prepareProductionDatabase } from '../production-storage.ts'
import { openDatabase } from '../database.ts'

test('Regla administrativa: ocho caracteres sin números obligatorios y límites comunes', () => {
  for (const value of ['abcdefgh', 'áéíóúñab', 'Una frase larga fácil de recordar', 'a'.repeat(128)]) assert.ok(isValidAdminPassword(value))
  for (const value of [null, 12345678, 'abcdefg', '       ', ' abcdefg ', 'a'.repeat(129)]) assert.ok(!isValidAdminPassword(value))
})

test('Ocho caracteres funcionan al cambiar, recuperar, activar y preparar administración', async t => {
  const root = resolve('.local/tests'); await mkdir(root, { recursive: true })
  const directory = await mkdtemp(join(root, 'admin-eight-'))
  const app = createApplication(join(directory, 'fixture.sqlite'))
  const initial = 'Frase ficticia anterior de administración', encoded = await hashPassword(initial)
  for (const name of ['owner', 'recovery']) app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES (?,?,?,'admin')").run(`${name}@example.test`, name, encoded)
  app.server.listen(0, '127.0.0.1'); await once(app.server, 'listening')
  t.after(() => new Promise<void>((done, fail) => app.server.close(error => error ? fail(error) : done())))
  const address = app.server.address(); assert.ok(address && typeof address === 'object')
  const base = `http://127.0.0.1:${address.port}`, auth = authRepository(app.db)
  let cookie = ''
  const call = (path: string, body: unknown) => fetch(base + '/api/local' + path, { method: 'POST', headers: { Origin: base, Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

  await t.test('cambio autenticado acepta ocho letras y conserva revocación de sesiones', async () => {
    const owner = (await auth.login('owner@example.test', initial))!
    cookie = auth.start(owner).split(';')[0]!
    const oldRequest = { headers: { cookie } } as IncomingMessage
    assert.equal((await call('/auth/password', { currentPassword: initial, password: 'abcdefg', confirm: 'abcdefg' })).status, 400)
    assert.equal((await call('/auth/password', { currentPassword: initial, password: 'abcdefgh', confirm: 'abcdefgh' })).status, 200)
    assert.equal(auth.session(oldRequest), null)
    assert.equal(await auth.login('owner@example.test', initial), null)
    assert.ok(await auth.login('owner@example.test', 'abcdefgh'))
  })
  await t.test('recuperación acepta ocho letras, invalida la clave anterior y consume enlace', async () => {
    let token = ''
    const recovery = adminRecovery(app.db, async mail => { token = new URLSearchParams(mail.path.split('#')[1]).get('token')! })
    recovery.request('recovery@example.test'); await recovery.deliverPending()
    assert.equal((await call('/admin-recovery/reset', { token, password: 'ijklmno', confirm: 'ijklmno' })).status, 400)
    assert.equal((await call('/admin-recovery/reset', { token, password: 'ijklmnop', confirm: 'ijklmnop' })).status, 200)
    assert.equal(await auth.login('recovery@example.test', initial), null)
    assert.ok(await auth.login('recovery@example.test', 'ijklmnop'))
    assert.equal((await call('/admin-recovery/reset', { token, password: 'ijklmnop', confirm: 'ijklmnop' })).status, 400)
  })
  await t.test('invitación permite elegir ocho letras sin asignar contraseña ajena', async () => {
    const owner = (await auth.login('owner@example.test', 'abcdefgh'))!
    cookie = auth.start(owner).split(';')[0]!
    const request = { headers: { cookie } } as IncomingMessage, team = adminTeam(app.db)
    const proof = { currentPassword: 'abcdefgh', confirmed: true }
    const account = await team.create(request, { name: 'Cuenta ficticia invitada', email: 'invited@example.test', ...proof }, randomUUID())
    const invitation = await team.invite(request, account.id, { revision: account.revision, ...proof })
    const token = new URLSearchParams(invitation.path.split('#')[1]).get('token')!
    assert.equal((await call('/admin-activation', { token, password: 'qrstuvw', confirm: 'qrstuvw' })).status, 400)
    assert.equal((await call('/admin-activation', { token, password: 'qrstuvwx', confirm: 'qrstuvwx' })).status, 200)
    assert.ok(await auth.login('invited@example.test', 'qrstuvwx'))
    assert.equal((await call('/admin-activation', { token, password: 'qrstuvwx', confirm: 'qrstuvwx' })).status, 400)
  })
  await t.test('preparación nueva admite ocho, sin sobrescribir bases ni admitir saltos de línea', async () => {
    const data = join(directory, 'bootstrap'), code = join(directory, 'code'); await mkdir(data); await mkdir(code)
    const config = readRuntimeConfig({ NODE_ENV: 'production', CAI_PUBLIC_ORIGIN: 'https://cai.example.test', CAI_DATA_DIR: data, CAI_TRUST_PROXY: 'loopback' }, code)
    await assert.rejects(prepareProductionDatabase(config, 'new@example.test', 'abcdefg'))
    await assert.rejects(prepareProductionDatabase(config, 'new@example.test', 'abcd\nefgh'))
    await prepareProductionDatabase(config, 'new@example.test', 'zyxwvuts')
    const db = openDatabase(config.databasePath)
    try { assert.ok(await authRepository(db).login('new@example.test', 'zyxwvuts')) } finally { db.close() }
    await assert.rejects(prepareProductionDatabase(config, 'new@example.test', 'abcdefgh'))
  })
})
