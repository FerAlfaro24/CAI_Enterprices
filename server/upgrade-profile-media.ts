import { DatabaseSync } from 'node:sqlite'
import { chmod } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readRuntimeConfig, type RuntimeConfig } from './runtime-config.ts'
import { checkProductionDatabase } from './production-storage.ts'
import { createProductionBackup } from './production-backup.ts'
import { verifyLocalBackup } from './verify-backup.ts'
import { migrateProfileMedia } from './profile-media-migration.ts'

/** No se invoca desde el arranque normal sin autorización explícita. */
export async function upgradeProfileMedia(config: RuntimeConfig, confirmation: { confirmed: boolean; serviceStopped: boolean }) {
  if (!confirmation.confirmed || !confirmation.serviceStopped) throw Error('Confirma la actualización 24→25 y detén el servicio antes de continuar.')
  checkProductionDatabase(config, 24)
  const path = await createProductionBackup(config)
  await chmod(path, 0o600)
  const before = await verifyLocalBackup(path)
  if (before.schema !== 24) throw Error('El respaldo no corresponde al esquema 24. No se actualizó la base.')
  const db = new DatabaseSync(config.databasePath)
  try {
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;')
    checkProductionDatabase(config, 24)
    migrateProfileMedia(db)
  } finally { db.close() }
  checkProductionDatabase(config, 25)
  return { schema: 25, backupFile: basename(path), before }
}

export async function upgradeProfileMediaAtStart(config: RuntimeConfig, authorization?: string, authorizedOrigin?: string) {
  if (!authorization) return
  if (authorization !== '24-to-25') throw Error('Autorización de actualización no válida.')
  if (authorizedOrigin && (config.policy.mode !== 'production' || config.policy.publicOrigin !== authorizedOrigin)) throw Error('La autorización de actualización pertenece a otro sitio.')
  try { checkProductionDatabase(config, 25); return } catch { /* Solo admite 24 como origen. */ }
  return upgradeProfileMedia(config, { confirmed: true, serviceStopped: true })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const result = await upgradeProfileMedia(readRuntimeConfig(), { confirmed: process.argv.includes('--confirm-24-to-25'), serviceStopped: process.argv.includes('--service-stopped') })
    console.info(JSON.stringify({ event: 'profile_media_upgraded', ...result }))
  } catch {
    console.error('No se completó la actualización 24→25. Conserva el respaldo y revisa el estado; no se restauraron datos ni se cambiaron accesos.')
    process.exitCode = 1
  }
}
