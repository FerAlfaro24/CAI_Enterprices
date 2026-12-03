import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { readRuntimeConfig } from '../runtime-config.ts'
import { checkProductionDatabase, prepareProductionDatabase } from '../production-storage.ts'
import { upgradeProfileMedia, upgradeProfileMediaAtStart } from '../upgrade-profile-media.ts'
import { verifyLocalBackup } from '../verify-backup.ts'
import { accessRepository } from '../access-repository.ts'
import { validateSubmission } from '../validation.ts'
import { randomUUID } from 'node:crypto'

test('Actualización 24→25: permiso exacto, respaldo y conservación de accesos', async () => {
  const root = resolve('.local/tests'); await mkdir(root, { recursive: true })
  const directory = await mkdtemp(join(root, 'profile-upgrade-')), data = join(directory, 'data'), code = join(directory, 'code')
  await mkdir(data); await mkdir(code)
  const config = readRuntimeConfig({ NODE_ENV: 'production', CAI_PUBLIC_ORIGIN: 'https://cai.example.test', CAI_TRUST_PROXY: 'loopback', CAI_DATA_DIR: data }, code)
  await prepareProductionDatabase(config, 'admin@example.test', 'Frase ficticia exclusivamente para actualizar perfiles')
  const db = new DatabaseSync(config.databasePath), hash = db.prepare('SELECT password_hash FROM admin_users').get()!.password_hash
  assert.ok(typeof hash === 'string')
  const receipt = accessRepository(db).submit(validateSubmission({ className: 'Inglés', firstName: 'Alumno', lastName: 'Ficticio', birthDate: '2000-01-01', email: 'upgrade@example.test', displayName: 'Alumno F.', avatarColor: '#1f56d6', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: false }), randomUUID())
  const owner = Number(receipt.id.slice(4))
  accessRepository(db).decide(receipt.id, 1, 'approve', 1)
  db.prepare('INSERT INTO student_accounts VALUES (?,?,?)').run(owner, hash, new Date().toISOString())
  db.prepare('INSERT INTO student_sessions VALUES (?,?,?)').run('a'.repeat(64), owner, Date.now() + 60_000)
  const tables = ['requests', 'students', 'student_accounts', 'student_sessions', 'public_profiles']
  const before = tables.map(table => db.prepare(`SELECT * FROM ${table}`).all())
  db.exec('DROP TABLE learning_saved; DROP TABLE learning_details; DELETE FROM migrations WHERE version=27; ALTER TABLE publications DROP COLUMN feed_visible; DELETE FROM migrations WHERE version=26; DROP TABLE profile_images; DELETE FROM migrations WHERE version=25'); db.close()
  await upgradeProfileMediaAtStart(config)
  checkProductionDatabase(config, 24)
  await assert.rejects(upgradeProfileMediaAtStart(config, 'true'), /Autorización/)
  await assert.rejects(upgradeProfileMediaAtStart(config, '24-to-25', 'https://other.example.test'), /otro sitio/)
  checkProductionDatabase(config, 24)
  for (const confirmation of [{ confirmed: false, serviceStopped: true }, { confirmed: true, serviceStopped: false }]) await assert.rejects(upgradeProfileMedia(config, confirmation), /Confirma/)
  await assert.rejects(readdir(join(data, 'backups')), { code: 'ENOENT' })
  const result = await upgradeProfileMediaAtStart(config, '24-to-25', 'https://cai.example.test')
  assert.equal(result?.schema, 25); checkProductionDatabase(config, 25)
  assert.equal((await verifyLocalBackup(join(data, 'backups', result!.backupFile))).schema, 24)
  const current = new DatabaseSync(config.databasePath, { readOnly: true })
  try {
    assert.equal(current.prepare('SELECT password_hash FROM admin_users').get()!.password_hash, hash)
    assert.equal(current.prepare('SELECT count(*) AS n FROM profile_images').get()!.n, 0)
    assert.deepEqual(tables.map(table => current.prepare(`SELECT * FROM ${table}`).all()), before)
  } finally { current.close() }
  const copies = await readdir(join(data, 'backups'))
  assert.equal(await upgradeProfileMediaAtStart(config, '24-to-25'), undefined)
  assert.deepEqual(await readdir(join(data, 'backups')), copies)
})
