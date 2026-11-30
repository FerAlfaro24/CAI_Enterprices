import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {openDatabase} from '../database.ts'
import {accessRepository} from '../access-repository.ts'
import {validateSubmission} from '../validation.ts'
import {publicProfileId} from '../public-profiles.ts'
import {learningRepository} from '../learning.ts'
import {learningRecommendations} from '../learning-recommendations.ts'
import {publications} from '../publications.ts'
import {parseCollectionQuery} from '../learning-collection-query.ts'
import type {LearningAchievement,LearningCollectionQuery,StudentUser} from '../contracts.ts'

test('Organización de colección: búsqueda completa, propietarios, estados y cursores',async t=>{
 await mkdir(resolve('.local/tests'),{recursive:true});const dir=await mkdtemp(resolve('.local/tests/collection-browser-')),db=openDatabase(join(dir,'fixture.sqlite'));t.after(()=>db.close())
 const admin=Number(db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('admin@example.test','Prueba','sin-acceso','admin')").run().lastInsertRowid)
 const user=(name:string):StudentUser=>{const receipt=accessRepository(db).submit(validateSubmission({className:'Inglés',firstName:name,lastName:'Ficticio',birthDate:'2000-01-01',email:name+'@example.test',displayName:name,avatarColor:'#8B624A',visibility:'privado',message:'',acceptRules:true,acceptPrivacy:false}),randomUUID());accessRepository(db).decide(receipt.id,1,'approve',admin);return{id:receipt.id,publicId:publicProfileId(db,Number(receipt.id.slice(4))),role:'student',name,displayName:name,program:'Inglés',group:'',avatarColor:'#8B624A'}}
 const alice=user('Alice'),bob=user('Bob'),repo=learningRepository(db),items:LearningAchievement[]=[]
 const query=(values:Partial<LearningCollectionQuery>={})=>({...parseCollectionQuery(new URLSearchParams()),...values})
 for(let i=0;i<25;i++)items.push(await repo.save(alice,null,{category:(['reading','music','screen'] as const)[i%3],title:i===0?'Needle en la primera página':i===4?'Literal 100%':'Descubrimiento '+i,practice:'Mi reflexión privada sobre esta experiencia.',expression:'',example:'',images:[],state:i===3||i===6?'draft':'completed'},randomUUID(),()=>true))
 const foreign=await repo.save(bob,null,{category:'reading',title:'Needle de otro alumno',practice:'Reflexión ajena que nunca debe aparecer.',expression:'',example:'',images:[],state:'completed'},randomUUID(),()=>true)
 await t.test('Encuentra registros fuera de la primera página sin mezclar propietarios',()=>{
  assert.equal(repo.mine(alice).items.length,20);const found=repo.browse(alice,query({q:'needle'}));assert.deepEqual(found.items.map(i=>i.id),[items[0]!.id]);assert.equal(found.counts.all,25);assert.equal(found.filteredTotal,1);assert.deepEqual(repo.browse(bob,query({q:'needle'})).items.map(i=>i.id),[foreign.id])
 })
 await t.test('Paginación sin repetidos, orden inverso y búsqueda literal',()=>{
  for(const sort of ['recent','oldest'] as const){const first=repo.browse(alice,query({sort})),second=repo.browse(alice,query({sort}),first.nextCursor!);assert.equal(first.items.length,20);assert.equal(second.items.length,5);assert.equal(new Set([...first.items,...second.items].map(i=>i.id)).size,25);assert.equal(first.items[0]!.id,sort==='oldest'?items[0]!.id:items[24]!.id)}
  assert.equal(repo.browse(alice,query({q:'%'})).filteredTotal,1);assert.equal(repo.browse(alice,query({q:"' OR 1=1 --"})).filteredTotal,0)
 })
 await t.test('El orden usa la fecha real y no supone que el identificador sea cronológico',()=>{
  const last=items[24]!,old=String(db.prepare('SELECT created_at FROM learning_achievements WHERE id=?').get(last.id)!.created_at)
  try{db.prepare('UPDATE learning_achievements SET created_at=? WHERE id=?').run('2000-01-01T00:00:00.000Z',last.id);assert.equal(repo.browse(alice,query({sort:'oldest'})).items[0]!.id,last.id);const first=repo.browse(alice,query()),second=repo.browse(alice,query(),first.nextCursor!);assert.equal(second.items.at(-1)!.id,last.id);assert.equal(new Set([...first.items,...second.items].map(i=>i.id)).size,25)}finally{db.prepare('UPDATE learning_achievements SET created_at=? WHERE id=?').run(old,last.id)}
 })
 const shared:string[]=[]
 for(const i of [0,1,2]){const requested=repo.submit(alice,items[i]!.id,{revision:items[i]!.revision,share:true,confirmed:true});publications(db).decide(requested.publication!.id,1,'approve',admin,'Contenido ficticio aprobado.',true);shared.push(requested.publication!.id)}
 await t.test('Filtros de categoría y estado mantienen el total privado correcto',()=>{
  const published=repo.browse(alice,query({status:'published'}));assert.equal(published.filteredTotal,3);assert.equal(repo.browse(alice,query({status:'private'})).filteredTotal,22);assert.equal(repo.browse(alice,query({status:'draft'})).filteredTotal,2);const reading=repo.browse(alice,query({category:'reading'}));assert.equal(reading.filteredTotal,9);assert.equal(reading.counts.music,8)
 })
 await t.test('Rechaza filtros inválidos antes de consultar',()=>{
  for(const params of ['category=foreign','status=all%27','sort=DROP','q='+('x'.repeat(121))])assert.throws(()=>parseCollectionQuery(new URLSearchParams(params)),{status:400})
 })
 await t.test('Guardados se ordenan por guardado real; cursor y filtros conservan propietario',()=>{
  const recs=learningRecommendations(db);for(const id of shared)recs.set(bob,id,{saved:true})
  const times=['2026-11-30T11:00:00.000Z','2026-11-30T12:00:00.000Z','2026-11-30T10:00:00.000Z'];shared.forEach((id,i)=>db.prepare('UPDATE learning_saved SET created_at=? WHERE student_id=? AND publication_id=?').run(times[i]!,Number(bob.id.slice(4)),Number(id.slice(4))))
  assert.deepEqual(recs.list(bob).items.map(i=>i.publicationId),[shared[1],shared[0],shared[2]]);assert.deepEqual(recs.list(bob,Number(shared[1]!.slice(4))).items.map(i=>i.publicationId),[shared[0],shared[2]]);assert.deepEqual(recs.list(bob,0,'music').items.map(i=>i.publicationId),[shared[1]]);assert.equal(recs.list(alice).items.length,0);assert.throws(()=>recs.list(alice,Number(shared[1]!.slice(4))),{status:409});assert.throws(()=>recs.list(bob,0,'invalid'),{status:400})
 })
 await t.test('Una cuenta suspendida pierde acceso a búsqueda y recuentos',()=>{
  db.prepare("UPDATE students SET status='suspendido' WHERE request_id=?").run(Number(alice.id.slice(4)));assert.throws(()=>repo.browse(alice,query()),{status:401})
 })
})
