import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import sharp from 'sharp'
import { transaction,type Database } from '../database.ts'
import { createProductionBackup } from '../production-backup.ts'
import { verifyLocalBackup } from '../verify-backup.ts'
import { checkProductionDatabase } from '../production-storage.ts'
import type { RuntimeConfig } from '../runtime-config.ts'
import { learningPublicationBody } from '../../shared/learning.ts'
import { exampleDataset,exampleOrigin,examplePeople,exampleWorks } from './data.ts'
import { exampleKey } from './import.ts'
import { achievementText,suppliedAlbums,suppliedCoverImages,suppliedRevision,suppliedStories,type SuppliedStory } from './supplied-content.ts'

type Image={bytes:Buffer;width:number;height:number}
export type SuppliedAssets={images:Record<string,Image>;covers:Image[]}
const marker=suppliedRevision+'.applied'
export async function prepareSuppliedAssets():Promise<SuppliedAssets>{
 const manifest=JSON.parse(await readFile(new URL('./supplied-assets/manifest.json',import.meta.url),'utf8')) as {name:string;file:string}[]
 const images:Record<string,Image>={}
 for(const entry of manifest){
  if(!/^[a-z]+$/.test(entry.name)||entry.file!==entry.name+'.webp')throw Error('Inventario de medios no válido.')
  const bytes=await readFile(new URL('./supplied-assets/'+entry.file,import.meta.url)),info=await sharp(bytes).metadata()
  if(info.format!=='webp'||info.exif||!info.width||!info.height)throw Error('Medio recibido no válido.')
  images[entry.name]={bytes,width:info.width,height:info.height}
 }
 const covers:Image[]=[]
 for(const name of suppliedCoverImages){
  // Mostrar la portada completa; la banda neutra evita recortar títulos o personajes.
  const result=await sharp(images[name]!.bytes).resize({width:1600,height:600,fit:'contain',background:'#EDE0CF'}).webp({quality:82}).toBuffer({resolveWithObject:true})
  covers.push({bytes:result.data,width:result.info.width,height:result.info.height})
 }
 return {images,covers}
}

/** Edición identificada del conjunto existente, no una segunda siembra ni una migración. */
export function refreshExampleContent(db:Database,assets:SuppliedAssets,confirmed:boolean){
 if(!confirmed)throw Error('Confirma la actualización de publicaciones de ejemplo.')
 if(db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(marker))return {applied:false as const}
 if(!db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(exampleDataset+'.applied')||db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(exampleDataset+'.retired'))throw Error('El conjunto original no está disponible para actualizarlo.')
 const admin=Number(db.prepare("SELECT id FROM admin_users WHERE active=1 AND activated=1 ORDER BY id LIMIT 1").get()?.id)
 if(!admin||assets.covers.length!==10)throw Error('Faltan coordinación o portadas preparadas.')
 const at=new Date().toISOString()
 return transaction(db,()=>{
  const owners:number[]=[],postIds:number[]=[]
  const notes='\n\nContenido de ejemplo.'
  let learned=0,ordinary=0,changedComments=0
  const commentsFor=(category:'reading'|'music'|'screen')=>category==='reading'?['Me gusta que también compartamos lo que nos cuesta. Yo voy página por página.','I am starting with short texts too. Thanks for sharing!','¡Buen avance! A veces releer un párrafo ayuda muchísimo.']:category==='music'?['¡Lo añado a mi lista! Me gusta practicar con música. 🎧','I recognise more words when I listen a second time.','Yo a veces solo disfruto la canción; otro día me pongo a practicar.']:['Voy a probar con una escena corta en lugar de una película entera.','Subtitles help me a lot. Little by little!','¡Sí! Describir lo que ves es una buena forma de empezar.']
  const editComments=(post:number,replies:readonly string[])=>{
   const rows=db.prepare("SELECT DISTINCT c.id,c.author_id FROM post_comments c JOIN comment_audit a ON a.comment_id=c.id WHERE c.publication_id=? AND a.action='example.imported' AND a.reason=? ORDER BY c.id").all(post,exampleDataset)
   rows.forEach((row,index)=>{
    if(!owners.includes(Number(row.author_id)))throw Error('Comentario ajeno al conjunto: no actualizar.')
    db.prepare('UPDATE post_comments SET body=?,revision=revision+1 WHERE id=?').run(replies[index%replies.length]!,row.id!)
    db.prepare('INSERT INTO comment_audit(comment_id,action,reason,created_at) VALUES (?,?,?,?)').run(row.id!,'example.content_updated',suppliedRevision,at)
    changedComments++
   })
  }
  for(const index of examplePeople.keys()){
   const owner=db.prepare('SELECT id,email FROM requests WHERE idempotency_key=?').get(exampleKey('person:'+index))
   if(!owner||owner.email!==`persona-${index+1}@cai-example.invalid`)throw Error('No se identificó un perfil del conjunto; no adoptar otro expediente.')
   owners.push(Number(owner.id))
  }
  const profileBefore=Number(db.prepare('SELECT COALESCE(SUM(length(bytes)),0) AS n FROM profile_images').get()!.n)
  if(profileBefore+assets.covers.reduce((n,x)=>n+x.bytes.length,0)>100*1024*1024)throw Error('Sin capacidad para portadas.')
  for(const [index,person] of examplePeople.entries()){
   const owner=owners[index]!,cover=assets.covers[index]!
   // Solo la portada del perfil ficticio; avatar, apodo y expediente permanecen intactos.
   const current=db.prepare("SELECT id FROM profile_images WHERE request_id=? AND kind='cover'").get(owner)
   if(!current)throw Error('Falta una portada original; revisar antes de actualizar.')
   db.prepare('UPDATE profile_images SET bytes=?,width=?,height=? WHERE id=?').run(cover.bytes,cover.width,cover.height,current.id!)
   const categories=index===0?['reading','music','screen'] as const:[person.route]
   for(const category of categories){
    const amount=index===0?exampleWorks[category].length:index<7?3:index===9?1:2
    for(let workIndex=0;workIndex<amount;workIndex++){
     const old=db.prepare('SELECT * FROM learning_achievements WHERE student_id=? AND create_key=?').get(owner,exampleKey(`learning:${index}:${category}:${workIndex}`))
     if(!old)throw Error('Falta un logro original; se cancela la edición completa.')
     const text=achievementText(index,workIndex,category),image=assets.images[text.image]
     if(!image)throw Error('Falta la portada de un logro.')
     const story:SuppliedStory|undefined=suppliedStories[`${index}:${category}:${workIndex}`]
     db.prepare('UPDATE learning_achievements SET title=?,practice=?,expression=?,example=?,updated_at=?,fingerprint=?,revision=revision+1 WHERE id=?').run(text.title,text.practice,text.expression,text.example,at,suppliedRevision,old.id!)
     const oldImage=db.prepare('SELECT id FROM learning_images WHERE achievement_id=? AND position=0').get(old.id!)
     if(!oldImage)throw Error('Falta la imagen original de un logro.')
     db.prepare('UPDATE learning_images SET bytes=?,width=?,height=? WHERE id=?').run(image.bytes,image.width,image.height,oldImage.id!)
     db.prepare('INSERT INTO learning_audit(achievement_id,action,actor,reason,created_at) VALUES (?,?,?,?,?)').run(old.id!,'example.content_updated',suppliedRevision,'Texto propio e imagen aportada por el titular.',at)
     if(old.publication_id){
      const post=db.prepare('SELECT id,author_id FROM publications WHERE id=? AND idempotency_key=?').get(old.publication_id,exampleKey(`post:${index}:${category}:${workIndex}`))
      if(!post||post.author_id!==owner)throw Error('La publicación no corresponde al logro de ejemplo.')
      postIds.push(Number(post.id))
      db.prepare('UPDATE publications SET title=?,body=?,category=?,revision=revision+1 WHERE id=?').run(story?.title??text.title,(story?.body??learningPublicationBody(text))+notes,story?'experience':'achievement',post.id!)
      if(story){
       const photo=assets.images[story.image]!
       const imageId=randomUUID()
       db.prepare('UPDATE learning_achievements SET publication_id=NULL WHERE id=?').run(old.id!)
       db.prepare("INSERT INTO gallery_images(id,idempotency_key,fingerprint,title,description,category,alt,program,group_name,authorization_reference,created_by,created_at,bytes,width,height,byte_size,audience,draft) VALUES (?,?,?,?,?,'activities',?,'','',?,?,?,?,?,?,?,'community',0)").run(imageId,exampleKey('supplied-story:'+post.id),exampleDataset,story.title,story.body,'Imagen aportada para '+story.title,'Material aportado por el titular; ejemplo '+exampleDataset,admin,at,photo.bytes,photo.width,photo.height,photo.bytes.length)
       db.prepare('INSERT INTO publication_images VALUES (?,?,0)').run(post.id!,imageId)
       ordinary++
      }
      db.prepare('INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,?,?)').run(post.id!,suppliedRevision,at)
      editComments(Number(post.id),story?.comments??commentsFor(category))
     }
     learned++
    }
   }
  }
  for(const [index,album] of suppliedAlbums.entries()){
   const post=db.prepare('SELECT id FROM publications WHERE idempotency_key=? AND content_fingerprint=? AND admin_author_id IS NOT NULL').get(exampleKey('album:'+index),exampleDataset)
   if(!post)throw Error('Falta un álbum original del conjunto.')
   postIds.push(Number(post.id))
   db.prepare('UPDATE publications SET title=?,body=?,revision=revision+1 WHERE id=?').run(album.title,album.description,post.id!)
   const photos=db.prepare('SELECT image_id FROM publication_images WHERE publication_id=? ORDER BY position').all(post.id!)
   if(photos.length!==2)throw Error('El álbum fue reorganizado; revisar antes de reemplazar sus fotos.')
   photos.forEach((photo,position)=>{
    const image=assets.images[album.images[position]!]!
    const owned=db.prepare('SELECT fingerprint FROM gallery_images WHERE id=?').get(photo.image_id!)
    if(owned?.fingerprint!==exampleDataset)throw Error('La foto del álbum no pertenece al conjunto.')
    db.prepare('UPDATE gallery_images SET title=?,description=?,category=?,alt=?,bytes=?,width=?,height=?,byte_size=?,revision=revision+1 WHERE id=?').run(album.title+' · '+(position+1),album.description,album.category,'Portada de '+album.images[position],image.bytes,image.width,image.height,image.bytes.length,photo.image_id!)
   })
   db.prepare('INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,?,?)').run(post.id!,suppliedRevision,at)
   editComments(Number(post.id),index===0?['Me gusta que haya opciones para distintos niveles.','I would start with a short extract.','¿Compartimos una recomendación cada semana?']:index===1?['¡Esta playlist va tomando forma! 🎶','I would add a song for a relaxing walk.','Me encanta la variedad de gustos.']:['Una escena corta y subtítulos: mi plan para hoy.','I want to try this with a film I already know.','Después podemos comentar en español lo que nos costó entender.'])
  }
  if(learned!==34||ordinary!==6||postIds.length!==25)throw Error('El conjunto preparado no coincide con la edición esperada.')
  const usedLearning=Number(db.prepare('SELECT COALESCE(SUM(length(bytes)),0) AS n FROM learning_images').get()!.n)
  const usedGallery=Number(db.prepare('SELECT COALESCE(SUM(length(bytes)),0) AS n FROM gallery_images').get()!.n)
  if(usedLearning>128*1024*1024||usedGallery>128*1024*1024||db.prepare('PRAGMA foreign_key_check').all().length)throw Error('La edición no superó capacidad/integridad; se revierte completa.')
  db.prepare('INSERT INTO audit_log(action,created_at) VALUES (?,?)').run(marker,at)
  return {applied:true as const,posts:25,achievements:34,sharedAchievements:16,ordinaryPosts:6,albums:3,comments:changedComments,covers:10}
 })
}

/** Carga temporal explícita en el arranque del piloto, con copia anterior obligatoria. */
export async function refreshExamplesAtStart(config:RuntimeConfig,authorization?:{revision:string;origin:string}){
 if(!authorization)return
 if(authorization.revision!==suppliedRevision||authorization.origin!==exampleOrigin||config.policy.mode!=='production'||config.policy.publicOrigin!==exampleOrigin)throw Error('Edición no autorizada en otro sitio.')
 checkProductionDatabase(config,27)
 const db=new DatabaseSync(config.databasePath)
 try{
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;')
  if(db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(marker))return {applied:false as const}
  const backup=await createProductionBackup(config)
  if((await verifyLocalBackup(backup)).schema!==27)throw Error('El respaldo previo no es válido.')
  return {...refreshExampleContent(db,await prepareSuppliedAssets(),true),backupFile:basename(backup)}
 }finally{db.close()}
}
