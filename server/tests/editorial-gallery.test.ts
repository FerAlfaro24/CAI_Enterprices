import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp,readdir} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {randomUUID} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import sharp from 'sharp'
import {createApplication} from '../app.ts'
import {galleryRepository} from '../gallery.ts'
import {institutionalPosts} from '../institutional-posts.ts'
import {publications} from '../publications.ts'
import {accessRepository} from '../access-repository.ts'
import {validateSubmission} from '../validation.ts'
import {commentsRepository} from '../comments.ts'
import {readRuntimeConfig} from '../runtime-config.ts'
import {prepareProductionDatabase,checkProductionDatabase} from '../production-storage.ts'
import {upgradeEditorialGalleryAtStart} from '../upgrade-editorial-gallery.ts'
import {verifyLocalBackup} from '../verify-backup.ts'
import type {StudentUser} from '../contracts.ts'

test('Galería editorial: origen CAI, álbum independiente y publicación opcional',async t=>{
 const root=resolve('.local/tests');await mkdir(root,{recursive:true})
 const folder=await mkdtemp(join(root,'editorial-')),app=createApplication(join(folder,'test.sqlite'),{},{demonstration:false}),db=app.db
 t.after(()=>db.close())
 const admin=Number(db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Prueba','ficticio','admin')").run().lastInsertRowid)
 const receipt=accessRepository(db).submit(validateSubmission({className:'Inglés',firstName:'Alumno',lastName:'De prueba',birthDate:'2000-01-01',email:'reader@example.test',displayName:'Alumno',avatarColor:'#8B624A',visibility:'privado',message:'',acceptRules:true,acceptPrivacy:false}),randomUUID())
 accessRepository(db).decide(receipt.id,1,'approve',admin)
 const user:StudentUser={id:receipt.id,publicId:randomUUID(),role:'student',name:'Alumno De prueba',displayName:'Alumno',avatarColor:'#8B624A',program:'Inglés',group:''}
 const bytes=await sharp({create:{width:300,height:200,channels:3,background:'#bd583e'}}).png().toBuffer()
 const gallery=galleryRepository(db),official=institutionalPosts(db),posts=publications(db)
 const photo=()=>gallery.create({title:'Fotografía de prueba',description:'Una fotografía sintética para comprobar la galería.',alt:'Rectángulo canela de prueba',category:'activities',audience:'community',program:'',group:'',authorizationReference:'Material sintético local',confirmed:true,draft:true,imageBase64:bytes.toString('base64')},randomUUID(),()=>admin)
 const draft=(ids:string[],kind:'album'|'story'|'notice'='album')=>({title:'Un recuerdo de CAI',body:'Un encuentro para recordar juntos.',kind,audience:'community',program:'',group:'',imageIds:ids,showInGallery:false,highlighted:false,expiresAt:null,confirmed:true})
 let album=0;let imageIds:string[]=[]
 await t.test('las imágenes de un alumno quedan en el feed, fuera de la galería',async()=>{
  const image=await photo(),post=posts.create(user,{title:'Mi imagen de referencia',body:'Una referencia compartida por un alumno.',category:'experience'},randomUUID())
  posts.decide(post.id,1,'approve',admin,undefined,true)
  db.prepare('INSERT INTO publication_images VALUES (?,?,0)').run(Number(post.id.slice(4)),image.id)
  db.prepare('UPDATE publications SET show_in_gallery=1 WHERE id=?').run(Number(post.id.slice(4)))
  assert.equal(posts.feed(user).find(x=>x.id===post.id)!.photos!.length,1)
  assert.ok(!gallery.forStudent(user).some(x=>x.id===image.id))
  assert.ok(gallery.image(image.id,user,false))
 })
 await t.test('publicación y aviso CAI aportan fotos sueltas, sin agruparse como álbum',async()=>{
  for(const kind of ['story','notice'] as const){
   const one=await photo(),two=await photo(),id=official.create(draft([one.id,two.id],kind),randomUUID(),admin)
   const images=gallery.forStudent(user).filter(x=>[one.id,two.id].includes(x.id))
   assert.equal(images.length,2);assert.ok(images.every(x=>!x.album&&x.publication?.id==='PUB-'+String(id).padStart(4,'0')))
  }
 })
 await t.test('álbum solo en Galería: las fotos se ven, el feed y las conversaciones no lo exponen',async()=>{
  const a=await photo(),b=await photo();imageIds=[a.id,b.id]
  const value={...draft(imageIds),feedVisible:false},key=randomUUID()
  album=official.create(value,key,admin);assert.equal(official.create(value,key,admin),album)
  const images=gallery.forStudent(user).filter(x=>imageIds.includes(x.id))
  assert.equal(images.length,2);assert.equal(new Set(images.map(x=>x.album?.id)).size,1);assert.ok(images.every(x=>x.album&&!x.publication))
  const id='PUB-'+String(album).padStart(4,'0')
  assert.ok(!posts.feed(user).some(x=>x.id===id));assert.throws(()=>posts.visible(user,id),{status:404})
  assert.throws(()=>commentsRepository(db).create(user,id,{body:'No debe aceptarse este comentario.'},randomUUID()),{status:404})
  assert.ok(gallery.image(a.id,user,false));assert.throws(()=>gallery.image(a.id,null,false),{status:404})
 })
 await t.test('compartir y quitar de Inicio reutiliza el mismo álbum y las mismas imágenes',()=>{
  const id='PUB-'+String(album).padStart(4,'0'),before=db.prepare('SELECT COUNT(*) AS n FROM gallery_images').get()!.n
  official.update(album,{revision:1,confirmed:true,withdraw:false,highlighted:false,expiresAt:null,feedVisible:true},admin)
  assert.ok(posts.feed(user).some(x=>x.id===id));assert.ok(gallery.forStudent(user).filter(x=>imageIds.includes(x.id)).every(x=>x.publication?.id===id))
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM gallery_images').get()!.n,before)
  assert.throws(()=>official.update(album,{revision:1,confirmed:true,withdraw:false,highlighted:false,expiresAt:null,feedVisible:false},admin),{status:409})
  official.update(album,{revision:2,confirmed:true,withdraw:false,highlighted:false,expiresAt:null,feedVisible:false},admin)
  assert.ok(!posts.feed(user).some(x=>x.id===id));assert.equal(gallery.forStudent(user).filter(x=>imageIds.includes(x.id)).length,2)
 })
 await t.test('un cliente no puede esconder publicaciones normales ni ampliar permisos',async()=>{
  const image=await photo()
  assert.throws(()=>official.create({...draft([image.id],'story'),feedVisible:false},randomUUID(),admin),{status:400})
  const id=official.create(draft([image.id],'story'),randomUUID(),admin)
  assert.throws(()=>official.update(id,{revision:1,confirmed:true,withdraw:false,highlighted:false,expiresAt:null,feedVisible:false},admin),{status:400})
  const group=db.prepare('SELECT program,name FROM course_groups WHERE active=1 LIMIT 1').get()!
  assert.ok(group)
  const privatePhoto=await gallery.create({title:'Foto restringida anterior',description:'Solo el grupo anterior autorizado.',alt:'Imagen de prueba restringida',category:'events',audience:'group',program:String(group.program),group:String(group.name),authorizationReference:'Fixture de permisos anteriores',confirmed:true,draft:true,imageBase64:bytes.toString('base64')},randomUUID(),()=>admin)
  assert.throws(()=>official.create(draft([privatePhoto.id]),randomUUID(),admin),{status:400});assert.ok(!gallery.forStudent(user).some(x=>x.id===privatePhoto.id))
 })
 await t.test('retirar el álbum lo oculta sin borrar fotos, historial o referencias',()=>{
  official.update(album,{revision:3,confirmed:true,withdraw:true,highlighted:false,expiresAt:null},admin)
  assert.ok(!gallery.forStudent(user).some(x=>imageIds.includes(x.id)));assert.throws(()=>gallery.image(imageIds[0]!,user,false),{status:404})
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM publication_images WHERE publication_id=?').get(album)!.n,2)
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[])
 })
})

test('Actualización25→26: copia previa, sin cambios de acceso y sin repetir la operación',async()=>{
 const root=resolve('.local/tests');await mkdir(root,{recursive:true})
 const folder=await mkdtemp(join(root,'editorial-upgrade-')),data=join(folder,'data'),code=join(folder,'code');await mkdir(data);await mkdir(code)
 const origin='https://cai-piloto-production.up.railway.app',config=readRuntimeConfig({NODE_ENV:'production',CAI_PUBLIC_ORIGIN:origin,CAI_TRUST_PROXY:'loopback',CAI_DATA_DIR:data},code)
 await prepareProductionDatabase(config,'admin@example.test','Contraseña ficticia de migración 2026')
 const db=new DatabaseSync(config.databasePath),admin=db.prepare('SELECT * FROM admin_users').all()
 db.exec('DROP TABLE learning_saved; DROP TABLE learning_details; DELETE FROM migrations WHERE version=27; ALTER TABLE publications DROP COLUMN feed_visible; DELETE FROM migrations WHERE version=26');db.close()
 checkProductionDatabase(config,25)
 assert.equal(await upgradeEditorialGalleryAtStart(config),undefined)
 await assert.rejects(upgradeEditorialGalleryAtStart(config,{confirmed:true,origin:'https://otro.example.test'}))
 const result=await upgradeEditorialGalleryAtStart(config,{confirmed:true,origin});assert.equal(result?.schema,26)
 assert.equal((await verifyLocalBackup(join(data,'backups',result!.backupFile))).schema,25)
 checkProductionDatabase(config,26)
 const migrated=new DatabaseSync(config.databasePath);assert.deepEqual(migrated.prepare('SELECT * FROM admin_users').all(),admin);migrated.close()
 assert.equal(await upgradeEditorialGalleryAtStart(config,{confirmed:true,origin}),undefined)
 assert.equal((await readdir(join(data,'backups'))).filter(name=>name.endsWith('.sqlite')).length,1)
})
