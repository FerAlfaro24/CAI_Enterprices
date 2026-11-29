import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {createApplication} from '../app.ts'
import {accessRepository} from '../access-repository.ts'
import {hashPassword} from '../auth.ts'
import {validateSubmission} from '../validation.ts'
import {communityDay,dailyGallery} from '../../shared/daily-gallery.ts'
import type {StudentUser,StudentNotice} from '../contracts.ts'

test('Fotos diarias: día CDMX, selección estable, sin duplicados y sin repetir ayer con suficientes fotos',()=>{
  assert.equal(communityDay(new Date('2026-11-30T05:59:59Z')),'2026-11-29')
  assert.equal(communityDay(new Date('2026-11-30T06:00:00Z')),'2026-11-30')
  for(const count of [0,1,2,3,5,6,7,12]){
    const photos=Array.from({length:count},(_,i)=>({id:String(i)}))
    const first=dailyGallery(photos,'2026-11-29'),second=dailyGallery(photos,'2026-11-30')
    assert.equal(first.length,Math.min(3,count));assert.equal(new Set(first.map(p=>p.id)).size,first.length)
    assert.deepEqual(dailyGallery([...photos].reverse(),'2026-11-29'),first)
    if(count>=6)assert.ok(!first.some(a=>second.some(b=>b.id===a.id)))
  }
  assert.deepEqual(dailyGallery([{id:'a'},{id:'a'}],'2026-11-29'),[{id:'a'}])
})

test('Bienvenidas reales: una por pareja, privada, persistente y solo para nuevos alumnos aprobados',async t=>{
  const root=resolve('.local/tests');await mkdir(root,{recursive:true})
  const folder=await mkdtemp(join(root,'social-home-')),app=createApplication(join(folder,'fixture.sqlite'))
  app.server.listen(0,'127.0.0.1');await once(app.server,'listening');const address=app.server.address();assert.ok(address&&typeof address==='object')
  const base=`http://127.0.0.1:${address.port}`
  t.after(async()=>{await new Promise<void>((done,fail)=>app.server.close(error=>error?fail(error):done()))})
  const password='Clave ficticia bienvenida 2026',hash=await hashPassword(password)
  const admin=Number(app.db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES('admin@example.test','Prueba',?,'admin')").run(hash).lastInsertRowid)
  const repo=accessRepository(app.db),cookies:Record<string,string>={},users:Record<string,StudentUser>={}
  const call=(path:string,method='GET',value?:unknown,actor='alice',origin=base)=>fetch(base+'/api/local'+path,{method,headers:{Origin:origin,Cookie:cookies[actor]??'',...(value===undefined?{}:{'Content-Type':'application/json'})},body:value===undefined?undefined:JSON.stringify(value)})
  for(const name of ['alice','bob','carol','old']){
    const receipt=repo.submit(validateSubmission({className:name==='carol'?'Francés':'Inglés',firstName:'Persona',lastName:'De prueba',birthDate:'2000-01-01',email:name+'@example.test',displayName:name,avatarColor:'#BC4833',visibility:'privado',message:'',acceptRules:true,acceptPrivacy:false}),randomUUID())
    repo.decide(receipt.id,1,'approve',admin)
    app.db.prepare('INSERT INTO student_accounts VALUES(?,?,?)').run(Number(receipt.id.slice(4)),hash,new Date().toISOString())
    const response=await call('/student/login','POST',{email:name+'@example.test',password},'none');assert.equal(response.status,200)
    cookies[name]=response.headers.getSetCookie().at(-1)!.split(';')[0]!
    users[name]=(await(await call('/student/me','GET',undefined,name)).json() as {user:StudentUser}).user
  }
  const target=users.bob!,url='/student/members/'+target.publicId+'/welcome'
  assert.equal((await call(url,'POST',{},'none')).status,401)
  assert.equal((await call(url,'POST',{},'alice','https://other.example.test')).status,403)
  assert.equal((await call(url,'POST',{message:'No se admite texto libre'})).status,400)
  assert.equal((await call('/student/members/'+users.alice!.publicId+'/welcome','POST',{})).status,400)
  const results=await Promise.all([call(url,'POST',{}),call(url,'POST',{}),call(url,'POST',{})]);assert.ok(results.every(r=>r.status===200))
  const inbox=async(actor:string)=>(await(await call('/student/notices','GET',undefined,actor)).json() as {notices:StudentNotice[]}).notices
  let greetings=(await inbox('bob')).filter(n=>n.kind.startsWith('community-welcome:'));assert.equal(greetings.length,1);assert.equal(greetings[0]!.important,false);assert.ok(greetings[0]!.message.includes('alice'))
  assert.ok(!(await inbox('carol')).some(n=>n.kind.startsWith('community-welcome:')))
  assert.deepEqual((await(await call('/student/welcomes')).json()),{sent:[target.publicId]})
  const notice=greetings[0]!
  assert.equal((await call('/student/notices/archive-viewed','POST',{ids:[notice.id]},'bob')).status,200)
  assert.equal((await call('/student/notices/dismiss-history','POST',{ids:[notice.id],confirmed:true},'bob')).status,200)
  assert.equal((await call(url,'POST',{})).status,200);assert.equal(app.db.prepare('SELECT count(*) AS n FROM local_notices WHERE request_id=? AND kind=?').get(Number(target.id.slice(4)),'community-welcome:'+users.alice!.publicId)!.n,1)
  assert.equal((await call(url,'POST',{},'carol')).status,200)
  greetings=(await inbox('bob')).filter(n=>n.kind.startsWith('community-welcome:'));assert.equal(greetings.length,1);assert.ok(greetings[0]!.message.includes('carol'))
  app.db.prepare('UPDATE students SET joined_at=? WHERE request_id=?').run('2026-01-01T00:00:00Z',Number(users.old!.id.slice(4)))
  assert.equal((await call('/student/members/'+users.old!.publicId+'/welcome','POST',{})).status,409)
  repo.setStudentStatus(target.id,1,'suspendido',admin)
  assert.equal((await call(url,'POST',{},'carol')).status,404)
})
