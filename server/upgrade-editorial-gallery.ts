import {DatabaseSync} from 'node:sqlite'
import {basename} from 'node:path'
import {checkProductionDatabase} from './production-storage.ts'
import {createProductionBackup} from './production-backup.ts'
import {verifyLocalBackup} from './verify-backup.ts'
import {migrateEditorialGallery} from './gallery-editorial-migration.ts'
import type {RuntimeConfig} from './runtime-config.ts'

export async function upgradeEditorialGalleryAtStart(config:RuntimeConfig,confirmation?:{confirmed:boolean;origin:string}){
 if(!confirmation)return
 if(!confirmation.confirmed||config.policy.mode!=='production'||config.policy.publicOrigin!==confirmation.origin||confirmation.origin!=='https://cai-piloto-production.up.railway.app')throw Error('La actualización de galería no está autorizada en otro sitio.')
 try{checkProductionDatabase(config,26);return}catch{/* Solo se admite25 como punto de partida. */}
 checkProductionDatabase(config,25)
 const backup=await createProductionBackup(config)
 if((await verifyLocalBackup(backup)).schema!==25)throw Error('El respaldo previo de galería no es válido.')
 const db=new DatabaseSync(config.databasePath)
 try{db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');migrateEditorialGallery(db)}finally{db.close()}
 checkProductionDatabase(config,26)
 return {schema:26,backupFile:basename(backup)}
}
