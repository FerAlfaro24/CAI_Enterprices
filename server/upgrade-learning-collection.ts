import { DatabaseSync } from 'node:sqlite'
import { basename } from 'node:path'
import { checkProductionDatabase } from './production-storage.ts'
import { createProductionBackup } from './production-backup.ts'
import { verifyLocalBackup } from './verify-backup.ts'
import { migrateLearningCollection } from './learning-collection-migration.ts'
import type { RuntimeConfig } from './runtime-config.ts'

export async function upgradeLearningCollectionAtStart(config: RuntimeConfig, confirmation?: { confirmed: boolean; origin: string }) {
  if (!confirmation) return
  if (!confirmation.confirmed || config.policy.mode !== 'production' || config.policy.publicOrigin !== confirmation.origin || confirmation.origin !== 'https://cai-piloto-production.up.railway.app') throw Error('La actualización de Logros no está autorizada para otro sitio.')
  try { checkProductionDatabase(config, 27); return } catch { /* Solo26 es un origen admitido. */ }
  checkProductionDatabase(config, 26)
  const backup = await createProductionBackup(config)
  if ((await verifyLocalBackup(backup)).schema !== 26) throw Error('El respaldo previo de Logros no es válido.')
  const db = new DatabaseSync(config.databasePath)
  try { db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;'); migrateLearningCollection(db) } finally { db.close() }
  checkProductionDatabase(config, 27)
  return { schema: 27, backupFile: basename(backup) }
}
