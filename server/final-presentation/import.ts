import {createHash,randomUUID} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {basename} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import sharp from 'sharp'
import {transaction,type Database} from '../database.ts'
import {validateSubmission} from '../validation.ts'
import {challengeDay,challengesRepository} from '../challenges.ts'
import {badgesRepository} from '../badges.ts'
import {queueNotice} from '../notices.ts'
import {createProductionBackup} from '../production-backup.ts'
import {verifyLocalBackup} from '../verify-backup.ts'
import {checkProductionDatabase} from '../production-storage.ts'
import type {RuntimeConfig} from '../runtime-config.ts'
import type {StudentUser,ChallengeDefinition,LearningCategory} from '../contracts.ts'
import {learningPublicationBody} from '../../shared/learning.ts'
import {achievementText} from '../example-community/supplied-content.ts'
import {finalDataset,finalOrigin,finalPeople,finalReplies,finalNotices,finalOfficialPost,presentationEmail} from './content.ts'

const marker=finalDataset+'.applied'
const stamp=(time:number)=>new Date(time).toISOString()
export const finalKey=(value:string)=>{const hex=createHash('sha256').update(finalDataset+':'+value).digest('hex');return `${hex.slice(0,8)}-${hex.slice(8,12)}-4${hex.slice(13,16)}-a${hex.slice(17,20)}-${hex.slice(20,32)}`}
type Image={bytes:Buffer;width:number;height:number}
export type FinalAssets={portraits:Image[];covers:Image[];works:Record<string,Image>}
export async function prepareFinalAssets():Promise<FinalAssets>{
 const works:Record<string,Image>={}
 const directory=new URL('../example-community/supplied-assets/',import.meta.url)
 for(const name of await readdir(directory)){if(!name.endsWith('.webp'))continue;const bytes=await readFile(new URL(name,directory)),meta=await sharp(bytes).metadata();works[name.slice(0,-5)]={bytes,width:meta.width!,height:meta.height!}}
 const portraits:Image[]=[],covers:Image[]=[]
 for(const person of finalPeople){
  const bytes=await readFile(new URL(`./assets/${person.slug}.webp`,import.meta.url)),meta=await sharp(bytes).metadata();portraits.push({bytes,width:meta.width!,height:meta.height!})
  const cover=await sharp(works[person.cover]!.bytes).resize({width:1600,height:600,fit:'contain',background:'#EDE0CF'}).webp({quality:82}).toBuffer({resolveWithObject:true});covers.push({bytes:cover.data,width:cover.info.width,height:cover.info.height})
 }
 return {portraits,covers,works}
}

/** Carga aditiva e idempotente: solo crea el conjunto nuevo solicitado para la presentación. */
export function seedFinalPresentation(db:Database,assets:FinalAssets,now=new Date()){
 if(db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(marker))return {applied:false as const,dataset:finalDataset}
 if(Number(db.prepare('SELECT MAX(version) AS n FROM migrations').get()!.n)!==27)throw Error('La presentación requiere esquema27.')
 const admin=Number(db.prepare("SELECT id FROM admin_users WHERE role='admin' AND active=1 AND activated=1 ORDER BY id LIMIT 1").get()?.id)
 if(!admin||assets.portraits.length!==6||assets.covers.length!==6)throw Error('Faltan coordinación o retratos completos.')
 const sources=db.prepare("SELECT g.* FROM gallery_images g JOIN publication_images x ON x.image_id=g.id JOIN publications p ON p.id=x.publication_id WHERE p.admin_author_id IS NOT NULL AND p.kind='album' AND p.show_in_gallery=1 AND p.status='publicada' AND g.audience='community' AND g.withdrawn_at IS NULL ORDER BY p.id DESC,x.position LIMIT 3").all()
 if(sources.length!==3)throw Error('Faltan tres fotografías oficiales autorizadas de un álbum vigente.')
 const emails=finalPeople.map((p,i)=>i===5?presentationEmail:`final-${p.slug}@cai-example.invalid`)
 for(const email of [...emails,...['fernanda','emiliano','melissa'].map(name=>`ingreso-final-${name}@cai-example.invalid`)])if(db.prepare('SELECT 1 FROM requests WHERE email=?').get(email))throw Error('Existe un expediente con el correo reservado: no sobrescribir.')
 const total=(table:string)=>Number(db.prepare(`SELECT COALESCE(SUM(length(bytes)),0) AS n FROM ${table}`).get()!.n)
 if(total('profile_images')>95*1024*1024||total('learning_images')>116*1024*1024||total('gallery_images')>116*1024*1024)throw Error('No hay capacidad suficiente para añadir material.')
 return transaction(db,()=>{
  const nowMs=now.getTime(),today=challengeDay(now),noon=Date.parse(today+'T18:00:00.000Z'),users:StudentUser[]=[],posts:number[]=[],sharedLearning:number[]=[]
  let achievements=0,attempts=0,comments=0
  const createPost=(owner:number,title:string,body:string,category:'achievement'|'experience',at:string,status='publicada')=>{
   const id=Number(db.prepare("INSERT INTO publications(author_id,idempotency_key,title,body,category,program,group_name,status,created_at,published_at,audience) VALUES (?,?,?,?,?,?,'',?,?,?,'community')").run(owner,finalKey('post:'+owner+':'+title),title,body,category,JSON.parse(String(db.prepare('SELECT payload FROM requests WHERE id=?').get(owner)!.payload)).program,status,at,status==='publicada'?at:null).lastInsertRowid)
   db.prepare('INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,?,?)').run(id,finalDataset,stamp(nowMs));db.prepare('INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,?,?)').run(id,status==='publicada'?'publication.approve':'publication.submitted',at);if(status==='publicada')posts.push(id);return id
  }
  const addLearning=(student:number,personIndex:number,category:LearningCategory,index:number,state:'draft'|'completed'='completed',review:'none'|'pending'|'approved'='approved',share=false)=>{
   const base=achievementText(personIndex+10,index,category),person=finalPeople[personIndex]!,at=stamp(nowMs-(review==='pending'?0.3:3+personIndex*2+index*8)*3600000)
   const practice=person.intro+'\n\n'+base.practice
   const publication=share?createPost(student,base.title,learningPublicationBody({...base,practice,example:base.example}), 'achievement',at,review==='pending'?'pendiente':'publicada'):null
   const id=Number(db.prepare("INSERT INTO learning_achievements(student_id,create_key,fingerprint,category,title,practice,expression,example,state,review,created_at,updated_at,validated_at,publication_id,reason) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(student,finalKey(`learning:${personIndex}:${category}:${index}`),finalDataset,category,base.title,practice,base.expression,base.example,state,review,at,at,review==='approved'?at:null,publication,review==='approved'?'Aprendizaje ficticio validado para la presentación.':null).lastInsertRowid)
   const image=assets.works[base.image];if(!image)throw Error('Falta una portada aportada.')
   db.prepare('INSERT INTO learning_images VALUES (?,?,?,?,?,?)').run(randomUUID(),id,0,image.bytes,image.width,image.height)
   const details={recommendation:'Empezar por una parte corta y disfrutar el proceso.',...(category==='reading'?{readingAmount:'Un capítulo o fragmento'}:category==='screen'?{screenType:'movie',audioLanguage:'Inglés',subtitlesLanguage:'Inglés'}:{creator:base.title.split(' — ')[1]??''})}
   db.prepare('INSERT INTO learning_details(achievement_id,details) VALUES (?,?)').run(id,JSON.stringify(details))
   db.prepare('INSERT INTO learning_audit(achievement_id,action,actor,reason,created_at) VALUES (?,?,?,?,?)').run(id,'presentation.imported',finalDataset,'Registro ficticio de presentación.',stamp(nowMs))
   if(publication&&review==='approved')sharedLearning.push(publication)
   achievements++;return id
  }
  for(const [index,person]of finalPeople.entries()){
   const joined=stamp(nowMs-(person.days-(index===5?0:1))*86400000-4*3600000),name=person.firstName+' '+person.lastName
   const payload=validateSubmission({className:person.className,firstName:person.firstName,lastName:person.lastName,birthDate:`${1991+index}-04-16`,email:emails[index],displayName:person.nickname,avatarColor:['#BC4833','#A34E26','#765568','#3E622E','#AB7630','#BC4833'][index],visibility:'privado',message:`Perfil ficticio para presentación final: ${finalDataset}. No contactar por correo.`,acceptRules:true,acceptPrivacy:false},now)
   const id=Number(db.prepare("INSERT INTO requests(idempotency_key,email,payload,status,created_at) VALUES (?,?,?,'aprobada',?)").run(finalKey('person:'+index),payload.email,JSON.stringify(payload),joined).lastInsertRowid)
   db.prepare('INSERT INTO students(request_id,joined_at) VALUES (?,?)').run(id,joined)
   const publicId=randomUUID();db.prepare('INSERT INTO public_profiles VALUES (?,?)').run(id,publicId)
   db.prepare('INSERT INTO audit_log(actor_id,request_id,action,created_at) VALUES (NULL,?,?,?)').run(id,finalDataset+'.person',stamp(nowMs))
   for(const [kind,image]of [['avatar',assets.portraits[index]!],['cover',assets.covers[index]!]] as const)db.prepare('INSERT INTO profile_images VALUES (?,?,?,?,?,?)').run(randomUUID(),id,kind,image.bytes,image.width,image.height)
   const user:StudentUser={id:`CAI-${String(id).padStart(4,'0')}`,publicId,role:'student',name,displayName:person.nickname,program:payload.program,group:'',avatarColor:payload.avatarColor};users.push(user)
   // La presentadora conserva las tres preguntas de hoy para resolverlas en vivo.
   const start=index===5?1:0
   for(let back=start;back<person.days+start;back++){
    const date=new Date(noon-back*86400000),day=challengeDay(date),calendar=challengesRepository(db,()=>date).calendar(day,0)
    for(const item of calendar.items){
     let assignment=db.prepare("SELECT id,content_json,revision,state FROM daily_challenges WHERE day=? AND program='' AND group_name='' AND slot=?").get(day,item.slot)
     if(!assignment){const inserted=db.prepare("INSERT INTO daily_challenges(day,program,group_name,slot,bank_id,content_json,state,source) VALUES (?,'','',?,?,?,'published','automatic')").run(day,item.slot,item.question.id,JSON.stringify(item.question));assignment={id:Number(inserted.lastInsertRowid),content_json:JSON.stringify(item.question),revision:1,state:'published'}}
     if(assignment.state!=='published')continue
     const q=JSON.parse(String(assignment.content_json)) as ChallengeDefinition,correct=(back*7+item.slot*3+index)%10<person.accuracy,answer=correct?q.correctIndex:(q.correctIndex+1)%q.options.length
     const at=stamp(Math.min(date.getTime()+index*60000+item.slot*1000,nowMs-3600000))
     db.prepare('INSERT INTO challenge_attempts(student_id,assignment_id,day,slot,answer_index,correct,points,created_at,request_key,fingerprint) VALUES (?,?,?,?,?,?,?,?,?,?)').run(id,assignment.id!,day,item.slot,answer,Number(correct),correct?15:5,at,finalKey(`answer:${index}:${day}:${item.slot}`),JSON.stringify([assignment.id,assignment.revision,answer]));attempts++
    }
   }
   for(const category of ['reading','music','screen'] as const){
    const count=index===5?5:index===3?3:2
    for(let i=0;i<count;i++)addLearning(id,index,category,i,'completed','approved',i<(index===5?2:1))
    if(index===5)addLearning(id,index,category,5,'draft','none')
   }
   createPost(id,person.storyTitle,person.story,'experience',stamp(nowMs-(index*8+1)*3600000))
   createPost(id,index===5?'Mi frase de esta semana':`Una pequeña victoria · ${person.nickname}`,index%2?'Today I explained an idea without translating every word. It was a short conversation, but I kept going. What small victory are you celebrating? ✨':'Hoy me animé a explicar una idea con palabras sencillas, aunque me faltara vocabulario. No salió perfecto y aun así pude comunicarme. Ese también es un logro. ¿Qué pequeña victoria celebran hoy? ✨','experience',stamp(nowMs-(index*11+28)*3600000))
  }
  // Pendientes reales en las bandejas, pero exclusivamente de personajes ficticios.
  createPost(Number(users[0]!.id.slice(4)),'Un paseo contado en inglés','This weekend I visited a park and tried to describe what I could see. I wrote a short paragraph and would like to share it with the community.','experience',stamp(nowMs-25*60000),'pendiente')
  createPost(Number(users[2]!.id.slice(4)),'Una recomendación para empezar','Me funcionó practicar con una escena corta en lugar de intentar ver una película completa. Quiero compartir esta idea para quienes apenas comienzan.','experience',stamp(nowMs-12*60000),'pendiente')
  addLearning(Number(users[1]!.id.slice(4)),1,'music',6,'completed','pending',true)
  addLearning(Number(users[4]!.id.slice(4)),4,'reading',6,'completed','pending',false)
  for(const [i,entry]of [{first:'Fernanda',last:'Castillo Díaz',email:'fernanda',className:'Inglés'},{first:'Emiliano',last:'Fuentes Rojas',email:'emiliano',className:'Francés'},{first:'Melissa',last:'Salazar Cruz',email:'melissa',className:'Español'}].entries()){
   const payload=validateSubmission({className:entry.className,firstName:entry.first,lastName:entry.last,birthDate:'2001-07-15',email:`ingreso-final-${entry.email}@cai-example.invalid`,displayName:entry.first,avatarColor:'#BC4833',visibility:'privado',message:'Solicitud ficticia preparada para mostrar la revisión de ingresos en la presentación final. Correo de ejemplo; no contactar.',acceptRules:true,acceptPrivacy:false},now)
   db.prepare("INSERT INTO requests(idempotency_key,email,payload,status,created_at) VALUES (?,?,?,'pendiente',?)").run(finalKey('applicant:'+i),payload.email,JSON.stringify(payload),stamp(nowMs-(18+i*12)*60000))
  }
  const officialIds:number[]=[]
  for(const [index,item]of [...finalNotices,finalOfficialPost].entries()){
   const at=stamp(nowMs-(index===0?7:index===1?45:90)*60000),kind=index<2?'notice':'story'
   const post=Number(db.prepare("INSERT INTO publications(admin_author_id,idempotency_key,title,body,category,program,group_name,status,created_at,published_at,audience,kind,show_in_gallery,feed_visible,content_fingerprint) VALUES (?,?,?,?,'experience','','','publicada',?,?,'community',?,1,1,?)").run(admin,finalKey('official:'+index),item.title,item.body,at,at,kind,finalDataset).lastInsertRowid)
   const source=sources[index]!,imageId=randomUUID(),bytes=Buffer.from(source.bytes as Uint8Array)
   db.prepare("INSERT INTO gallery_images(id,idempotency_key,fingerprint,title,description,category,alt,program,group_name,authorization_reference,created_by,created_at,bytes,width,height,byte_size,audience,draft) VALUES (?,?,?,?,?,? ,?,'','',?,?,?,?,?,?,?,'community',0)").run(imageId,finalKey('official-image:'+index),finalDataset,item.title,item.body.slice(0,500),'activities',String(source.alt),finalDataset+'; reutilización autorizada de '+String(source.id),admin,at,bytes,Number(source.width),Number(source.height),bytes.length)
   db.prepare('INSERT INTO publication_images VALUES (?,?,0)').run(post,imageId)
   db.prepare('INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,?,?)').run(post,finalDataset,stamp(nowMs));posts.push(post);officialIds.push(post)
   if(index<2)for(const user of users)queueNotice(db,Number(user.id.slice(4)),'Nuevo aviso de CAI',item.title,'announcement')
  }
  for(const [index,post]of posts.entries()){
   const owner=db.prepare('SELECT author_id,published_at FROM publications WHERE id=?').get(post)!
   for(let offset=1;offset<=4;offset++){
    const user=users[(index+offset)%users.length]!,id=Number(user.id.slice(4));if(id===owner.author_id)continue
    const at=stamp(Math.min(Date.parse(String(owner.published_at))+offset*60000,nowMs-60000))
    db.prepare('INSERT INTO post_reactions(publication_id,student_id,reaction,revision,updated_at) VALUES (?,?,?,1,?)').run(post,id,['love','wellDone','congrats','amazing','funny'][(index+offset)%5]!,at)
    if(offset>2)continue
    const comment=Number(db.prepare("INSERT INTO post_comments(publication_id,author_id,request_key,body,status,created_at) VALUES (?,?,?,?,'publicado',?)").run(post,id,finalKey(`comment:${post}:${id}`),finalReplies[(index+offset)%finalReplies.length]!,at).lastInsertRowid)
    db.prepare('INSERT INTO comment_audit(comment_id,student_id,action,reason,created_at) VALUES (?,?,?,?,?)').run(comment,id,'presentation.imported',finalDataset,at);comments++
   }
  }
  for(const [i,user]of users.entries()){
   const own=Number(user.id.slice(4)),choices=sharedLearning.filter(post=>db.prepare('SELECT author_id FROM publications WHERE id=?').get(post)!.author_id!==own)
   for(const post of choices.slice(i,i+(i===5?3:1)))db.prepare('INSERT INTO learning_saved VALUES (?,?,?)').run(own,post,stamp(nowMs-(i+2)*60000))
   badgesRepository(db).synchronizeAutomatic(user)
   queueNotice(db,own,'Tu espacio ya está tomando forma','Tienes nuevos descubrimientos y avances para consultar en Mi espacio. Compartirlos sigue siendo tu decisión.','information')
  }
  if(db.prepare('PRAGMA foreign_key_check').all().length)throw Error('La carga no conserva las referencias; se revierte completa.')
  db.prepare('INSERT INTO audit_log(actor_id,request_id,action,created_at) VALUES (?,NULL,?,?)').run(admin,marker,stamp(nowMs))
  return {applied:true as const,dataset:finalDataset,people:users.length,posts:posts.length,achievements,attempts,comments,pendingRequests:3,pendingPosts:2,pendingLearning:2,officialIds,presenterId:users[5]!.id,presenterEmail:presentationEmail}
 })
}

export async function importFinalPresentationAtStart(config:RuntimeConfig,authorization?:{dataset:string;origin:string}){
 if(!authorization)return
 if(authorization.dataset!==finalDataset||authorization.origin!==finalOrigin||config.policy.mode!=='production'||config.policy.publicOrigin!==finalOrigin)throw Error('La carga final solo está autorizada en el piloto indicado.')
 checkProductionDatabase(config,27)
 const db=new DatabaseSync(config.databasePath)
 try{
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;')
  if(db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(marker))return {applied:false as const,dataset:finalDataset}
  const backup=await createProductionBackup(config),verified=await verifyLocalBackup(backup)
  if(verified.schema!==27)throw Error('No se verificó la copia previa de esquema27.')
  const assets=await prepareFinalAssets()
  return {...seedFinalPresentation(db,assets),backupFile:basename(backup)}
 }finally{db.close()}
}
