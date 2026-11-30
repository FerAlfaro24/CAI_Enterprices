import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFile, mkdtemp, mkdir, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { readRuntimeConfig } from '../runtime-config.ts'
import { checkProductionDatabase, prepareProductionDatabase } from '../production-storage.ts'
import { openDatabase } from '../database.ts'
import { accessRepository } from '../access-repository.ts'
import { validateSubmission } from '../validation.ts'
import { upgradeReceiptsAtStart, upgradeRequestReceipts } from '../upgrade-request-receipts.ts'
import { verifyLocalBackup } from '../verify-backup.ts'

async function fixture() {
  const root = resolve('.local/tests'); await mkdir(root, { recursive: true })
  const directory = await mkdtemp(join(root, 'receipt-upgrade-'))
  const data = join(directory, 'data'), code = join(directory, 'code')
  await mkdir(data); await mkdir(code)
  const config = readRuntimeConfig({ NODE_ENV: 'production', CAI_PUBLIC_ORIGIN: 'https://cai.example.test', CAI_TRUST_PROXY: 'loopback', CAI_DATA_DIR: data }, code)
  await prepareProductionDatabase(config, 'admin@example.test', 'Frase exclusivamente ficticia para actualizar')
  const db = openDatabase(config.databasePath)
  const receipt = accessRepository(db).submit(validateSubmission({ className: 'Inglés', firstName: 'Alumno', lastName: 'Anterior', birthDate: '2000-01-01', email: 'old@example.test', displayName: 'Alumno A.', avatarColor: '#1f56d6', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: true }), randomUUID())
  const passwordHash = db.prepare('SELECT password_hash FROM admin_users').get()!.password_hash
  db.exec('DROP TABLE learning_saved; DROP TABLE learning_details; DELETE FROM migrations WHERE version=27; ALTER TABLE publications DROP COLUMN feed_visible; DELETE FROM migrations WHERE version=26; DROP TABLE IF EXISTS profile_images; DELETE FROM migrations WHERE version=25; DROP TABLE request_receipts; DELETE FROM migrations WHERE version=24')
  db.close()
  return { config, receipt, passwordHash }
}

test('Actualización explícita 23→24 respalda, conserva datos/accesos y no envía acuses históricos', async () => {
  const f = await fixture()
  assert.throws(() => checkProductionDatabase(f.config), /esquema 27/)
  checkProductionDatabase(f.config, 23)
  const result = await upgradeRequestReceipts(f.config, { confirmed: true, serviceStopped: true })
  assert.equal(result.schema, 24)
  const backup = await verifyLocalBackup(join(f.config.dataDirectory, 'backups', result.backupFile))
  assert.equal(backup.schema, 23); assert.equal(backup.requests, 1)
  const restored = join(f.config.dataDirectory, 'restored-copy')
  await mkdir(restored)
  const restoredPath = join(restored, 'cai.sqlite')
  await copyFile(join(f.config.dataDirectory, 'backups', result.backupFile), restoredPath)
  assert.deepEqual(await verifyLocalBackup(restoredPath), backup)
  checkProductionDatabase({ ...f.config, dataDirectory: restored, databasePath: restoredPath }, 23)
  checkProductionDatabase(f.config, 24)
  const db = new DatabaseSync(f.config.databasePath, { readOnly: true })
  try {
    assert.equal(db.prepare('SELECT password_hash FROM admin_users').get()!.password_hash, f.passwordHash)
    assert.equal(db.prepare('SELECT id FROM requests').get()!.id, Number(f.receipt.id.slice(4)))
    assert.equal(db.prepare('SELECT count(*) AS n FROM request_receipts').get()!.n, 0)
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0)
  } finally { db.close() }
})

test('No actualiza sin confirmación ni servicio detenido; no repite una base24', async () => {
  const f = await fixture()
  for (const confirmation of [{ confirmed: false, serviceStopped: true }, { confirmed: true, serviceStopped: false }]) {
    await assert.rejects(upgradeRequestReceipts(f.config, confirmation), /Confirma/)
    checkProductionDatabase(f.config, 23)
  }
  await assert.rejects(readdir(join(f.config.dataDirectory, 'backups')), { code: 'ENOENT' })
  await upgradeRequestReceipts(f.config, { confirmed: true, serviceStopped: true })
  const before = await readdir(join(f.config.dataDirectory, 'backups'))
  await assert.rejects(upgradeRequestReceipts(f.config, { confirmed: true, serviceStopped: true }), /esquema 23/)
  assert.deepEqual(await readdir(join(f.config.dataDirectory, 'backups')), before)
})

test('No adopta automáticamente una base antigua distinta de23', async () => {
  const f = await fixture(), db = new DatabaseSync(f.config.databasePath)
  db.exec('DROP TABLE account_emails; DELETE FROM migrations WHERE version=23'); db.close()
  await assert.rejects(upgradeRequestReceipts(f.config, { confirmed: true, serviceStopped: true }), /esquema 23/)
  const verify = new DatabaseSync(f.config.databasePath, { readOnly: true })
  try { assert.equal(verify.prepare('SELECT max(version) AS n FROM migrations').get()!.n, 22) }
  finally { verify.close() }
})

test('Arranque: sin autorización no migra; autorización exacta y repetición24 sin otra copia', async () => {
  const f = await fixture()
  await upgradeReceiptsAtStart(f.config)
  checkProductionDatabase(f.config, 23)
  await assert.rejects(upgradeReceiptsAtStart(f.config, 'true'), /Autorización/)
  checkProductionDatabase(f.config, 23)
  const upgraded = await upgradeReceiptsAtStart(f.config, '23-to-24')
  assert.equal(upgraded?.schema, 24)
  const files = await readdir(join(f.config.dataDirectory, 'backups'))
  assert.equal(await upgradeReceiptsAtStart(f.config, '23-to-24'), undefined)
  assert.deepEqual(await readdir(join(f.config.dataDirectory, 'backups')), files)
})
