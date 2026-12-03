import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdir,mkdtemp} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {createApplication} from '../app.ts'
import {accessRepository} from '../access-repository.ts'
import {studentAccounts} from '../student-accounts.ts'
import {hashPassword} from '../auth.ts'
import {validateSubmission} from '../validation.ts'
import {publications} from '../publications.ts'
import {commentsRepository} from '../comments.ts'
import type {StudentUser,PublishedPost} from '../contracts.ts'

test('Feed: dos comentarios públicos recientes, mismo permiso que la conversación',async t=>{
 const root=resolve('.local/tests');await mkdir(root,{recursive:true});const directory=await mkdtemp(join(root,'post-preview-')),app=createApplication(join(directory,'fixture.sqlite'))
 app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const address=app.server.address();assert.ok(address&&typeof address==='object');const base=`http://127.0.0.1:${address.port}`
 t.after(()=>new Promise<void>((done,fail)=>app.server.close(error=>error?fail(error):done())))
 const password='Clave ficticia vista previa 2026',hash=await hashPassword(password)
 const admin=Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES('admin@example.test','Prueba',?,'admin')").run(hash).lastInsertRowid)
 const users:Record<string,StudentUser>={},repo=accessRepository(app.db)
 for(const name of ['alice','bob','carol']){
  const receipt=repo.submit(validateSubmission({className:name==='carol'?'Francés':'Inglés',firstName:'Persona',lastName:'Sintética',birthDate:'2000-01-01',email:name+'@example.test',displayName:name,avatarColor:'#BC4833',visibility:'privado',message:'',acceptRules:true,acceptPrivacy:false}),randomUUID())
  repo.decide(receipt.id,1,'approve',admin);app.db.prepare('INSERT INTO student_accounts VALUES(?,?,?)').run(Number(receipt.id.slice(4)),hash,new Date().toISOString());users[name]=(await studentAccounts(app.db).login(name+'@example.test',password))!
 }
 const posts=publications(app.db),comments=commentsRepository(app.db),post=posts.create(users.alice!,{title:'Conversación de prueba',body:'Texto ficticio compartido para probar las vistas previas.',category:'experience'},randomUUID())
 posts.decide(post.id,1,'approve',admin,undefined,true)
 const add=(author:string,body:string,status='publicado')=>app.db.prepare('INSERT INTO post_comments(publication_id,author_id,request_key,body,status,created_at) VALUES(?,?,?,?,?,?)').run(Number(post.id.slice(4)),Number(users[author]!.id.slice(4)),randomUUID(),body,status,new Date().toISOString())
 await t.test('solo dos últimas, orden de conversación y sin datos privados',async()=>{
  add('alice','Pública primera');add('bob','Pública segunda');add('carol','Pública tercera')
  for(const state of ['pendiente','rechazado','retirado'])add('alice','Texto privado '+state,state)
  const items=comments.preview(users.bob!,post.id)
  assert.deepEqual(items.map(item=>item.body),['Pública segunda','Pública tercera']);assert.ok(!JSON.stringify(items).includes('Texto privado'));assert.ok(!JSON.stringify(items).includes('@example.test'))
  assert.deepEqual(Object.keys(items[0]!).sort(),['author','body','createdAt','id'])
  const login=await fetch(base+'/api/local/student/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({email:'bob@example.test',password})})
  const cookie=login.headers.getSetCookie().at(-1)!.split(';')[0]!
  const feed=await(await fetch(base+'/api/local/student/posts',{headers:{Cookie:cookie}})).json() as {posts:PublishedPost[]}
  assert.deepEqual(feed.posts.find(item=>item.id===post.id)!.commentPreviews,items)
 })
 await t.test('retirar un comentario lo elimina de la vista previa',()=>{
  app.db.prepare("UPDATE post_comments SET status='retirado' WHERE body='Pública tercera'").run()
  assert.deepEqual(comments.preview(users.bob!,post.id).map(item=>item.body),['Pública primera','Pública segunda'])
 })
 await t.test('autores inactivos y audiencias históricas siguen protegidos',()=>{
  repo.setStudentStatus(users.bob!.id,1,'suspendido',admin)
  assert.deepEqual(comments.preview(users.alice!,post.id).map(item=>item.body),['Pública primera'])
  app.db.prepare("UPDATE publications SET audience='group' WHERE id=?").run(Number(post.id.slice(4)))
  assert.throws(()=>comments.preview(users.carol!,post.id),/No se encontró|disponible/)
 })
 await t.test('la vista previa no permite consultar una publicación retirada',()=>{
  app.db.prepare("UPDATE publications SET status='retirada' WHERE id=?").run(Number(post.id.slice(4)))
  assert.throws(()=>comments.preview(users.alice!,post.id),/No se encontró|disponible/)
 })
})
