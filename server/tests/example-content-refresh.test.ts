import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdir,mkdtemp} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {randomUUID,createHash} from 'node:crypto'
import {createApplication} from '../app.ts'
import {accessRepository} from '../access-repository.ts'
import {validateSubmission} from '../validation.ts'
import {publications} from '../publications.ts'
import {badgesRepository} from '../badges.ts'
import {leaderboardsRepository} from '../leaderboards.ts'
import {prepareExampleAssets,seedExampleCommunity,importExamplesAtStart} from '../example-community/import.ts'
import {prepareSuppliedAssets,refreshExampleContent,refreshExamplesAtStart} from '../example-community/refresh.ts'
import {suppliedRevision} from '../example-community/supplied-content.ts'
import {exampleDataset,exampleOrigin} from '../example-community/data.ts'
import {readRuntimeConfig} from '../runtime-config.ts'
import {prepareProductionDatabase} from '../production-storage.ts'
import type {StudentUser} from '../contracts.ts'

test('Actualizar ejemplos: medios recibidos, idiomas, separación de relatos y preservación',async t=>{
 const root=resolve('.local/tests');await mkdir(root,{recursive:true})
 const directory=await mkdtemp(join(root,'supplied-content-'))
 const app=createApplication(join(directory,'fixture.sqlite'),{},{demonstration:false}),db=app.db
 t.after(()=>db.close())
 const admin=Number(db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Prueba','ficticio','admin')").run().lastInsertRowid)
 const receipt=accessRepository(db).submit(validateSubmission({className:'Inglés',firstName:'Alumno',lastName:'Existente',birthDate:'2000-01-01',email:'existing@example.test',displayName:'Alumno E.',avatarColor:'#8B624A',visibility:'privado',message:'Conservar',acceptRules:true,acceptPrivacy:false}),randomUUID())
 accessRepository(db).decide(receipt.id,1,'approve',admin)
 const owner:StudentUser={id:receipt.id,publicId:randomUUID(),role:'student',name:'Alumno Existente',displayName:'Alumno E.',program:'Inglés',group:'',avatarColor:'#8B624A'}
 const original=publications(db).create(owner,{title:'Historia real anterior',body:'Esta historia y todos sus datos deben permanecer intactos.',category:'experience'},randomUUID())
 publications(db).decide(original.id,1,'approve',admin,undefined,true)
 seedExampleCommunity(db,await prepareExampleAssets())
 const fakePost=db.prepare('SELECT id FROM publications WHERE author_id<>? AND author_id IS NOT NULL LIMIT 1').get(Number(owner.id.slice(4)))!
 const comment=Number(db.prepare("INSERT INTO post_comments(publication_id,author_id,request_key,body,status,created_at) VALUES (?,?,?,'Gracias por compartir.','publicado',?)").run(fakePost.id!,Number(owner.id.slice(4)),randomUUID(),new Date().toISOString()).lastInsertRowid)
 const realComment=db.prepare('SELECT * FROM post_comments WHERE id=?').get(comment)
 const beforeRequest=db.prepare('SELECT * FROM requests').all(),beforeSettings=db.prepare('SELECT * FROM community_controls').all()
 const beforePost=db.prepare('SELECT * FROM publications WHERE id=?').get(Number(original.id.slice(4)))
 const attempts=db.prepare('SELECT * FROM challenge_attempts').all(),badges=db.prepare('SELECT * FROM badge_grants').all()
 const avatars=db.prepare("SELECT * FROM profile_images WHERE kind='avatar' ORDER BY request_id").all()
 const learningState=db.prepare('SELECT id,student_id,state,review,validated_at FROM learning_achievements ORDER BY id').all()
 const notices=db.prepare('SELECT * FROM local_notices').all()
 const tops=leaderboardsRepository(db).snapshot(owner)
 const assets=await prepareSuppliedAssets()
 const hash=()=>createHash('sha256').update(JSON.stringify(['learning_achievements','learning_images','profile_images','gallery_images','publications','post_comments','publication_images','audit_log'].map(table=>db.prepare('SELECT * FROM '+table+' ORDER BY 1').all()))).digest('hex')
 await t.test('una imagen ausente a mitad de la edición revierte todos los cambios',()=>{
  const before=hash(),images={...assets.images};delete images.tintin
  assert.throws(()=>refreshExampleContent(db,{...assets,images},true))
  assert.equal(hash(),before)
 })
 await t.test('actualiza las25 entradas con20 medios recibidos y preserva identidades, puntos y comentarios reales',()=>{
  assert.throws(()=>refreshExampleContent(db,assets,false))
  const result=refreshExampleContent(db,assets,true)
  assert.equal(result.applied,true)
  if(!result.applied)assert.fail('Debe actualizarse una vez.')
  assert.equal(result.posts,25);assert.equal(result.ordinaryPosts,6);assert.equal(result.comments,57)
  assert.deepEqual(db.prepare('SELECT * FROM requests').all(),beforeRequest)
  assert.deepEqual(db.prepare('SELECT * FROM community_controls').all(),beforeSettings)
  assert.deepEqual(db.prepare('SELECT * FROM publications WHERE id=?').get(Number(original.id.slice(4))),beforePost)
  assert.deepEqual(db.prepare('SELECT * FROM post_comments WHERE id=?').get(comment),realComment)
  assert.deepEqual(db.prepare('SELECT * FROM challenge_attempts').all(),attempts)
  assert.deepEqual(db.prepare('SELECT * FROM badge_grants').all(),badges)
  assert.deepEqual(db.prepare("SELECT * FROM profile_images WHERE kind='avatar' ORDER BY request_id").all(),avatars)
  assert.deepEqual(db.prepare('SELECT id,student_id,state,review,validated_at FROM learning_achievements ORDER BY id').all(),learningState)
  assert.deepEqual(db.prepare('SELECT * FROM local_notices').all(),notices)
  const feed=publications(db).feed(owner),examples=feed.filter(p=>p.id!==original.id)
  assert.equal(examples.length,25);assert.equal(examples.filter(p=>p.category==='achievement').length,16)
  assert.ok(examples.every(p=>p.photos?.length))
  assert.ok(examples.some(p=>p.body.includes('I listened')));assert.ok(examples.some(p=>p.body.includes('Hoy leí')))
  const visible=db.prepare('SELECT publication_id FROM learning_achievements WHERE publication_id IS NOT NULL').all()
  assert.equal(visible.length,16)
  assert.deepEqual(leaderboardsRepository(db).snapshot(owner).global.entries,tops.global.entries)
  // La edición no inventa métricas nuevas para conservar las insignias existentes.
  for(const row of db.prepare("SELECT r.id FROM requests r WHERE email LIKE '%@cai-example.invalid'").all())badgesRepository(db).snapshot({...owner,id:'CAI-'+String(row.id).padStart(4,'0')})
  assert.deepEqual(db.prepare('SELECT * FROM badge_grants').all(),badges)
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0)
 })
 await t.test('no duplica fotos ni sobreescribe una edición posterior al reiniciar',()=>{
  const before=hash();assert.equal(refreshExampleContent(db,assets,true).applied,false);assert.equal(hash(),before)
 })
})

test('Edición hospedada: autorización de origen y copia verificada previa',async()=>{
 const root=resolve('.local/tests');await mkdir(root,{recursive:true})
 const directory=await mkdtemp(join(root,'supplied-production-')),code=join(directory,'code'),data=join(directory,'data')
 await mkdir(code);await mkdir(data)
 const config=readRuntimeConfig({NODE_ENV:'production',CAI_PUBLIC_ORIGIN:exampleOrigin,CAI_DATA_DIR:data,CAI_TRUST_PROXY:'loopback'},code)
 assert.equal(await refreshExamplesAtStart(config),undefined)
 await assert.rejects(refreshExamplesAtStart(config,{revision:suppliedRevision,origin:'https://otro.example.test'}))
 await prepareProductionDatabase(config,'admin@example.test','Clave ficticia solo para pruebas 2026')
 await importExamplesAtStart(config,{dataset:exampleDataset,origin:exampleOrigin})
 const result=await refreshExamplesAtStart(config,{revision:suppliedRevision,origin:exampleOrigin})
 assert.ok(result&&'backupFile' in result&&result.backupFile)
 assert.equal((await refreshExamplesAtStart(config,{revision:suppliedRevision,origin:exampleOrigin}))?.applied,false)
})
