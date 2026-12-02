import { reviewQueueCounts } from '../../src/features/admin/reviewQueues.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {mkdtemp,mkdir} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {createApplication} from '../app.ts'
import {accessRepository} from '../access-repository.ts'
import {validateSubmission} from '../validation.ts'
import {hashPassword} from '../auth.ts'
import type {LearningAchievement,LocalStudent,LearningReview,ReviewPost} from '../contracts.ts'

test('Coordinación esencial: contadores separados y estado efectivo de acceso',async t=>{
 const root=resolve('.local/tests');await mkdir(root,{recursive:true});const dir=await mkdtemp(join(root,'admin-workspace-')),app=createApplication(join(dir,'fixture.sqlite'))
 app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const base='http://127.0.0.1:'+(app.server.address() as {port:number}).port
 t.after(()=>new Promise<void>(done=>app.server.close(()=>done())))
 const password='Clave ficticia para coordinar 2026',hash=await hashPassword(password),actor=Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Prueba',?,'admin')").run(hash).lastInsertRowid)
 const repo=accessRepository(app.db),receipt=repo.submit(validateSubmission({className:'Francés',firstName:'Alumna',lastName:'Prueba',birthDate:'2000-01-01',email:'student@example.test',displayName:'Alumna',avatarColor:'#BC4833',visibility:'privado',message:'',acceptRules:true,acceptPrivacy:false}),randomUUID())
 repo.decide(receipt.id,1,'approve',actor);const student=Number(receipt.id.slice(4));app.db.prepare('INSERT INTO student_accounts VALUES (?,?,?)').run(student,hash,new Date().toISOString())
 const cookies:Record<string,string>={}
 const call=(path:string,method='GET',data?:unknown,who='admin')=>fetch(base+'/api/local'+path,{method,headers:{Origin:base,Cookie:cookies[who]??'','Content-Type':'application/json','Idempotency-Key':randomUUID()},body:data===undefined?undefined:JSON.stringify(data)})
 for(const who of ['admin','student']){const r=await call(who==='admin'?'/auth/login':'/student/login','POST',{email:who+'@example.test',password},'anonymous');assert.equal(r.status,200);cookies[who]=r.headers.getSetCookie().at(-1)!.split(';')[0]!}
 let item:LearningAchievement
 await t.test('un logro privado pendiente se cuenta separado del archivo anterior',async()=>{
  const saved=await call('/student/achievements','POST',{category:'reading',title:'Lectura de prueba',practice:'Practiqué saludos y conté una historia.',expression:'',example:'',state:'completed',images:[]},'student');assert.equal(saved.status,201);item=(await saved.json() as {item:LearningAchievement}).item
  const submit=await call('/student/achievements/'+item.id+'/submit','POST',{revision:item.revision,share:false,confirmed:true},'student');assert.equal(submit.status,200)
  app.db.prepare('INSERT INTO badge_requests(student_id,badge_id,description,created_at,request_key) VALUES (?,?,?,?,?)').run(student,'book-buddy','Solicitud histórica ficticia',new Date().toISOString(),randomUUID())
  const counts=await(await call('/badge-counts')).json() as {counts:{pending:number};learningPending:number;legacyPending:number};assert.equal(counts.learningPending,1);assert.equal(counts.legacyPending,1);assert.equal(counts.counts.pending,2)
 })
 await t.test('validar en privado reduce el contador sin publicar el aprendizaje',async()=>{
  const reviews=await(await call('/achievements/reviews')).json() as {items:LearningAchievement[]};const review=reviews.items.find(value=>value.id===item.id)!;assert.ok(review)
  assert.equal((await call('/achievements/'+review.id+'/review','POST',{revision:review.revision,decision:'approve',reason:'Aprendizaje revisado en privado',confirmed:true})).status,200)
  const count=await(await call('/badge-counts')).json() as {learningPending:number;legacyPending:number};assert.equal(count.learningPending,0);assert.equal(count.legacyPending,1)
  assert.equal(app.db.prepare('SELECT count(*) AS n FROM publications WHERE author_id=?').get(student)!.n,0)
 })
 let sharedValidated:LearningReview
 await t.test('las bandejas separan historias y logros sin duplicar los compartidos',async()=>{
  for(const category of ['experience','achievement'])assert.equal((await call('/student/posts','POST',{category,title:'Historia '+category,body:'Contenido ficticio compartido para comprobar la bandeja.'},'student')).status,201)
  const mine=(await(await call('/student/achievements','GET',undefined,'student')).json() as {items:LearningAchievement[]}).items
  const validated=mine.find(value=>value.id===item.id)!
  assert.equal((await call('/student/achievements/'+validated.id+'/submit','POST',{revision:validated.revision,share:true,confirmed:true},'student')).status,200)
  for(const share of [true,false]){
   const saved=await call('/student/achievements','POST',{category:'music',title:share?'Canción compartida':'Canción privada',practice:'Practiqué vocabulario en una canción.',expression:'',example:'',state:'completed',images:[]},'student')
   assert.equal(saved.status,201);const current=(await saved.json() as {item:LearningAchievement}).item
   assert.equal((await call('/student/achievements/'+current.id+'/submit','POST',{revision:current.revision,share,confirmed:true},'student')).status,200)
  }
  const reviews=(await(await call('/achievements/reviews')).json() as {items:LearningReview[]}).items
  assert.equal(reviews.length,3);sharedValidated=reviews.find(value=>value.id===item.id)!;assert.equal(sharedValidated.review,'approved');assert.equal(sharedValidated.publication?.status,'pendiente')
  const counts=(await(await call('/badge-counts')).json() as {learningPending:number}).learningPending;assert.equal(counts,3)
  const posts=(await(await call('/posts')).json() as {posts:ReviewPost[]}).posts
  assert.deepEqual(reviewQueueCounts(posts,counts),{publications:1,achievements:4})
  assert.deepEqual(reviewQueueCounts([...posts,{...posts[0]!,institutional:true}],counts),{publications:1,achievements:4})
 })
 await t.test('un logro validado puede aprobar su publicación sin perder la validación',async()=>{
  const previous=sharedValidated.validatedAt
  const response=await call('/achievements/'+sharedValidated.id+'/review','POST',{revision:sharedValidated.revision,decision:'approve',reason:'Publicación del logro comprobada',confirmed:true});assert.equal(response.status,200)
  const result=(await response.json() as {item:LearningAchievement}).item
  assert.equal(result.publication?.status,'publicada');assert.equal(result.validatedAt,previous)
  assert.equal((await call('/achievements/'+sharedValidated.id+'/review','POST',{revision:sharedValidated.revision,decision:'approve',reason:'Revisión repetida fuera de fecha',confirmed:true})).status,409)
  const counts=(await(await call('/badge-counts')).json() as {learningPending:number}).learningPending,posts=(await(await call('/posts')).json() as {posts:ReviewPost[]}).posts
  assert.equal(counts,2);assert.deepEqual(reviewQueueCounts(posts,counts),{publications:1,achievements:3})
 })
 await t.test('los contadores y expedientes requieren administración',async()=>{for(const path of ['/badge-counts','/students']){assert.equal((await call(path,'GET',undefined,'student')).status,401);assert.equal((await call(path,'GET',undefined,'anonymous')).status,401)}})
 await t.test('la ficha identifica moderación sin alterar el estado manual de inscripción',async()=>{
  const entry=repo.students()[0]!
  assert.equal((await call('/community/students/'+entry.id+'/moderate','POST',{studentRevision:entry.revision,removeComment:false,suspend:true,durationDays:1,reason:'Medida ficticia para probar el panel',confirmed:true})).status,200)
  const list=(await(await call('/students')).json() as {students:LocalStudent[]}).students,restricted=list[0]!
  assert.equal(restricted.status,'activo');assert.equal(restricted.restriction?.reason,'Medida ficticia para probar el panel');assert.ok(Date.parse(restricted.restriction!.expiresAt!));assert.equal((await call('/student/me','GET',undefined,'student')).status,401)
  assert.equal((await call('/community/restrictions/'+restricted.restriction!.id+'/revoke','POST',{revision:1,reason:'Medida revisada en la prueba',confirmed:true})).status,200)
  assert.equal((await(await call('/students')).json() as {students:LocalStudent[]}).students[0]!.restriction,undefined)
 })
 await t.test('una medida vencida no mantiene bloqueada la ficha',async()=>{
  app.db.prepare('UPDATE student_restrictions SET ended_at=NULL,ended_by=NULL,end_reason=NULL,expires_at=? WHERE student_id=?').run(Date.now()-1000,student)
  assert.equal((await(await call('/students')).json() as {students:LocalStudent[]}).students[0]!.restriction,undefined)
 })
})
