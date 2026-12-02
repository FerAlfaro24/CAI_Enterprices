import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,mkdir} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {createApplication} from '../app.ts'
import {hashPassword} from '../auth.ts'
import {accessRepository} from '../access-repository.ts'
import {validateSubmission} from '../validation.ts'
import {seedFinalPresentation,prepareFinalAssets,importFinalPresentationAtStart} from '../final-presentation/import.ts'
import {presentationEmail,finalDataset} from '../final-presentation/content.ts'
import {learningRepository} from '../learning.ts'
import {reviewQueueCounts} from '../../src/features/admin/reviewQueues.ts'
import {publications} from '../publications.ts'
import {studentAccounts} from '../student-accounts.ts'
import type {RuntimeConfig} from '../runtime-config.ts'

export async function presentationFixture(){
 const root=resolve('.local/tests');await mkdir(root,{recursive:true});const dir=await mkdtemp(join(root,'final-presentation-')),app=createApplication(join(dir,'fixture.sqlite'))
 const hash=await hashPassword('Clave ficticia de presentación 2026'),admin=Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Coordinación ficticia',?,'admin')").run(hash).lastInsertRowid)
 const repo=accessRepository(app.db),receipt=repo.submit(validateSubmission({className:'Inglés',firstName:'Alumno',lastName:'Anterior',birthDate:'1999-01-01',email:'anterior@example.test',displayName:'Anterior',avatarColor:'#BC4833',visibility:'privado',message:'Registro previo que debe conservarse.',acceptRules:true,acceptPrivacy:false}),randomUUID());repo.decide(receipt.id,1,'approve',admin)
 const old=Number(receipt.id.slice(4));app.db.prepare('INSERT INTO student_accounts VALUES (?,?,?)').run(old,hash,new Date().toISOString())
 const bytes=await readFile(new URL('../../src/assets/official/aula.webp',import.meta.url)),post=Number(app.db.prepare("INSERT INTO publications(admin_author_id,idempotency_key,title,body,category,program,group_name,status,created_at,published_at,audience,kind,show_in_gallery,feed_visible) VALUES (?,?,'Álbum previo','Fotografías públicas para la prueba.','experience','','','publicada',?,?,'community','album',1,0)").run(admin,randomUUID(),new Date().toISOString(),new Date().toISOString()).lastInsertRowid)
 for(let i=0;i<3;i++){const id=randomUUID();app.db.prepare("INSERT INTO gallery_images(id,idempotency_key,fingerprint,title,description,category,alt,program,group_name,authorization_reference,created_by,created_at,bytes,width,height,byte_size,audience,draft) VALUES (?,?,?,'Aula','Foto pública de prueba','activities','Aula de CAI','','','Fixture autorizada',?,?,?,1080,720,?,'community',0)").run(id,randomUUID(),'fixture',admin,new Date().toISOString(),bytes,bytes.length);app.db.prepare('INSERT INTO publication_images VALUES (?,?,?)').run(post,id,i)}
 return {app,dir,admin,old}
}

test('Preparación final aditiva, completa y recuperable',async t=>{
 const {app,old}=await presentationFixture(),db=app.db,assets=await prepareFinalAssets(),now=new Date('2026-12-02T16:00:00Z')
 const existing={request:db.prepare('SELECT * FROM requests WHERE id=?').get(old),account:db.prepare('SELECT * FROM student_accounts WHERE request_id=?').get(old),images:db.prepare('SELECT id,bytes FROM gallery_images ORDER BY id').all(),notices:db.prepare('SELECT * FROM local_notices WHERE request_id=?').all(old)}
 await t.test('un medio ausente revierte toda la carga, sin tocar alumnos anteriores',()=>{
  const broken={...assets,works:{}}
  assert.throws(()=>seedFinalPresentation(db,broken,now))
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM requests').get()!.n,1)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM challenge_attempts').get()!.n,0)
 })
 const result=seedFinalPresentation(db,assets,now);assert.equal(result.applied,true)
 await t.test('seis perfiles, colecciones, historial y pendientes completos',async()=>{
  if(!result.applied)throw Error('No se cargó la muestra')
  assert.equal(result.people,6);assert.equal(result.pendingRequests,3);assert.equal(result.pendingPosts,2);assert.equal(result.pendingLearning,2)
  assert.ok(result.achievements>=50);assert.ok(result.attempts>=240);assert.ok(result.comments>=50)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM profile_images').get()!.n,12)
  const presenter=db.prepare('SELECT id,payload FROM requests WHERE email=?').get(presentationEmail)!;assert.equal(JSON.parse(String(presenter.payload)).displayName,'Vale')
  const id=Number(presenter.id)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM challenge_attempts WHERE student_id=? AND day=?').get(id,'2026-12-02')!.n,0)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM learning_saved WHERE student_id=?').get(id)!.n,3)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM learning_achievements WHERE student_id=? AND validated_at IS NOT NULL').get(id)!.n,15)
  assert.ok(Number(db.prepare("SELECT COUNT(*) AS n FROM badge_grants WHERE student_id=? AND status='active'").get(id)!.n)>=8)
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM student_accounts WHERE request_id=?').get(id)!.n,0)
  assert.ok(await studentAccounts(db).login('anterior@example.test','Clave ficticia de presentación 2026'))
  const counts=reviewQueueCounts(publications(db).review(),learningRepository(db).pendingCount());assert.deepEqual(counts,{publications:2,achievements:2})
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM requests WHERE status='pendiente'").get()!.n,3)
 })
 await t.test('preserva registros, cuentas, fotos y avisos anteriores; el reintento no duplica',()=>{
  assert.deepEqual(db.prepare('SELECT * FROM requests WHERE id=?').get(old),existing.request);assert.deepEqual(db.prepare('SELECT * FROM student_accounts WHERE request_id=?').get(old),existing.account)
  const ids=existing.images.map(row=>String(row.id));assert.deepEqual(ids.map(id=>db.prepare('SELECT id,bytes FROM gallery_images WHERE id=?').get(id)),existing.images)
  assert.deepEqual(db.prepare('SELECT * FROM local_notices WHERE request_id=?').all(old),existing.notices)
  const before=db.prepare('SELECT COUNT(*) AS n FROM publications').get()!.n;assert.equal(seedFinalPresentation(db,assets,now).applied,false);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM publications').get()!.n,before)
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0)
 })
 await t.test('la carga exige autorización y origen exactos',async()=>{
  const config={policy:{mode:'production',publicOrigin:'https://otro.example'},databasePath:'sin-base'} as RuntimeConfig
  await assert.rejects(importFinalPresentationAtStart(config,{dataset:finalDataset,origin:'https://otro.example'}))
  assert.equal(await importFinalPresentationAtStart(config),undefined)
 })
})
