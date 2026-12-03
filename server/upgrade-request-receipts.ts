import { DatabaseSync } from 'node:sqlite'
import { chmod } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readRuntimeConfig, type RuntimeConfig } from './runtime-config.ts'
import { checkProductionDatabase } from './production-storage.ts'
import { createProductionBackup } from './production-backup.ts'
import { verifyLocalBackup } from './verify-backup.ts'
import { migrateRequestReceipts } from './request-receipt-migration.ts'

/** Paso explícito, únicamente 23→24; el arranque normal no lo invoca. */
export async function upgradeRequestReceipts(config: RuntimeConfig, confirmation: { confirmed: boolean; serviceStopped: boolean }) {
  if (!confirmation.confirmed || !confirmation.serviceStopped) throw Error('Confirma la actualización 23→24 y detén el servicio antes de continuar.')
  checkProductionDatabase(config, 23)
  const backupPath = await createProductionBackup(config)
  await chmod(backupPath, 0o600)
  const before = await verifyLocalBackup(backupPath)
  if (before.schema !== 23) throw Error('El respaldo no corresponde al esquema de origen. No se actualizó la base.')
  const db = new DatabaseSync(config.databasePath)
  try {
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;')
    // Volver a comprobar tras generar y verificar la copia.
    checkProductionDatabase(config, 23)
    migrateRequestReceipts(db)
  } finally { db.close() }
  checkProductionDatabase(config, 24)
  return { schema: 24, backupFile: basename(backupPath), before }
}

/** Solo para el arranque de una réplica con volumen exclusivo, antes de abrir la API. */
export async function upgradeReceiptsAtStart(config: RuntimeConfig, authorization?: string) {
  if (authorization === undefined || authorization === '') return
  if (authorization !== '23-to-24') throw Error('Autorización de actualización no válida.')
  try { checkProductionDatabase(config, 24); return } catch { /* Únicamente se admite23 como origen. */ }
  return upgradeRequestReceipts(config, { confirmed: true, serviceStopped: true })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const result = await upgradeRequestReceipts(readRuntimeConfig(), {
      confirmed: process.argv.includes('--confirm-23-to-24'), serviceStopped: process.argv.includes('--service-stopped'),
    })
    console.info(JSON.stringify({ event: 'request_receipts_upgraded', ...result }))
  } catch {
    console.error('No se completó la actualización explícita 23→24. Conserva el respaldo y revisa el estado antes de arrancar; no se restauraron datos ni se renovaron accesos.')
    process.exitCode = 1
  }
}
