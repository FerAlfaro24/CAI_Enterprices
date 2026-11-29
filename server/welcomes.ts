import {transaction,type Database} from './database.ts'
import {queueNotice} from './notices.ts'
import {unrestrictedStudent} from './student-restrictions.ts'
import {HttpError,record} from './validation.ts'
import type {StudentUser} from './contracts.ts'

/** The immutable notice also serves as the welcome receipt, even after dismissal.
 * BEGIN IMMEDIATE serializes retries so two tabs cannot send duplicate greetings.
 */
export function welcomes(db:Database){
  const kind=(user:StudentUser)=>'community-welcome:'+user.publicId
  return {
    sent(user:StudentUser):string[]{
      return db.prepare('SELECT DISTINCT p.public_id FROM local_notices n JOIN public_profiles p ON p.request_id=n.request_id WHERE n.kind=?').all(kind(user)).map(row=>String(row.public_id))
    },
    send(user:StudentUser,memberId:string,value:unknown){
      if(Object.keys(record(value)).length)throw new HttpError(400,'La bienvenida no admite texto ni destinatarios adicionales.')
      if(memberId===user.publicId)throw new HttpError(400,'La bienvenida es para un nuevo compañero.')
      return transaction(db,()=>{
        const target=db.prepare(`SELECT r.id,s.joined_at FROM public_profiles p JOIN requests r ON r.id=p.request_id JOIN students s ON s.request_id=r.id WHERE p.public_id=? AND r.status='aprobada' AND s.status='activo' AND ${unrestrictedStudent('r.id')}`).get(memberId)
        if(!target)throw new HttpError(404,'Este compañero no está disponible.')
        // A retry confirms the original receipt, regardless of age or history dismissal.
        if(db.prepare('SELECT id FROM local_notices WHERE request_id=? AND kind=?').get(Number(target.id),kind(user)))return {sent:true}
        const joined=Date.parse(String(target.joined_at)),now=Date.now()
        if(!Number.isFinite(joined)||joined>now||joined<now-7*86400000)throw new HttpError(409,'Las bienvenidas están disponibles durante los primeros siete días en CAI.')
        queueNotice(db,Number(target.id),'¡Te dan la bienvenida a CAI!',`${user.displayName} te envía un saludo de bienvenida. ¡Qué gusto tenerte en nuestra comunidad!`,kind(user))
        return {sent:true}
      })
    },
  }
}
