import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { createApplication } from '../app.ts'
import { accessRepository } from '../access-repository.ts'
import { validateSubmission } from '../validation.ts'
import { publications } from '../publications.ts'
import { socialProfiles } from '../social-profiles.ts'
import { badgesRepository } from '../badges.ts'
import { leaderboardsRepository } from '../leaderboards.ts'
import { prepareExampleAssets, seedExampleCommunity, retireExampleCommunity, importExamplesAtStart } from '../example-community/import.ts'
import { exampleDataset, exampleOrigin } from '../example-community/data.ts'
import { readRuntimeConfig } from '../runtime-config.ts'
import { prepareProductionDatabase } from '../production-storage.ts'
import type { StudentUser } from '../contracts.ts'

test('Comunidad de ejemplo: contenido, preservación, reintentos y retirada', async t => {
  const root = resolve('.local/tests'); await mkdir(root, { recursive: true })
  const directory = await mkdtemp(join(root,'example-community-'))
  const app = createApplication(join(directory,'fixture.sqlite'), {}, { demonstration: false })
  t.after(() => app.db.close())
  const db = app.db, admin = Number(db.prepare("INSERT INTO admin_users(email,name,password_hash,role) VALUES ('example-admin@example.test','Prueba','hash-ficticio','admin')").run().lastInsertRowid)
  const receipt = accessRepository(db).submit(validateSubmission({ className:'Francés',firstName:'Alumno',lastName:'Existente',birthDate:'2000-01-01',email:'existing@example.test',displayName:'Alumno E.',avatarColor:'#8B624A',visibility:'privado',message:'Conservar',acceptRules:true,acceptPrivacy:false }), randomUUID())
  accessRepository(db).decide(receipt.id,1,'approve',admin)
  const owner: StudentUser = { id:receipt.id,publicId:randomUUID(),role:'student',name:'Alumno Existente',displayName:'Alumno E.',program:'Francés',group:'',avatarColor:'#8B624A' }
  const own = publications(db).create(owner,{title:'Una publicación anterior',body:'Esta publicación ya existía antes de cargar los ejemplos.',category:'experience'},randomUUID())
  publications(db).decide(own.id,1,'approve',admin,undefined,true)
  const oldRequest = db.prepare('SELECT * FROM requests WHERE id=?').get(Number(owner.id.slice(4)))
  const oldPost = db.prepare('SELECT * FROM publications WHERE id=?').get(Number(own.id.slice(4)))
  const controls = db.prepare('SELECT * FROM community_controls').all()
  const notices = db.prepare('SELECT * FROM local_notices WHERE request_id=?').all(Number(owner.id.slice(4)))
  const assets = await prepareExampleAssets(), time = new Date('2026-11-29T23:00:00.000Z')
  await t.test('el fallo a mitad de carga deshace todo el conjunto', () => {
    const invalid = { ...assets, covers: assets.covers.slice() }
    invalid.covers[9] = { ...assets.covers[9]!, bytes: null as unknown as Buffer }
    assert.throws(() => seedExampleCommunity(db,invalid,time))
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM requests').get()!.n,1)
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM challenge_attempts').get()!.n,0)
  })
  await t.test('diez personas, imágenes, conversaciones y Tops variados sin tocar lo anterior', () => {
    const result = seedExampleCommunity(db,assets,time)
    if (!result.applied) assert.fail('El conjunto debía cargarse por primera vez.')
    assert.equal(result.people,10); assert.equal(result.posts,25); assert.equal(result.achievements,34)
    assert.ok(result.comments! >= 40); assert.ok(result.attempts! > 400)
    assert.deepEqual(db.prepare('SELECT * FROM requests WHERE id=?').get(Number(owner.id.slice(4))),oldRequest)
    assert.deepEqual(db.prepare('SELECT * FROM publications WHERE id=?').get(Number(own.id.slice(4))),oldPost)
    assert.deepEqual(db.prepare('SELECT * FROM community_controls').all(),controls)
    assert.deepEqual(db.prepare('SELECT * FROM local_notices WHERE request_id=?').all(Number(owner.id.slice(4))),notices)
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM student_accounts').get()!.n,0)
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM google_identities').get()!.n,0)
    const tops = leaderboardsRepository(db,()=>time).snapshot(owner)
    for (const board of [tops.week,tops.month,tops.global]) { assert.equal(board.entries.length,10); assert.ok(new Set(board.entries.map(x=>x.points)).size>3); assert.ok(board.entries.every(x=>x.member.avatarPath)) }
    const feed = publications(db).feed(owner)
    assert.equal(feed.length,26); assert.ok(feed.filter(x=>x.category==='achievement').every(x=>x.photos?.length===1))
    const target = db.prepare("SELECT p.public_id,r.id,r.payload FROM public_profiles p JOIN requests r ON r.id=p.request_id WHERE r.email='persona-1@cai-example.invalid'").get()!
    const social = socialProfiles(db)(owner,String(target.public_id))
    assert.ok(social.member.avatarPath); assert.ok(social.member.coverPath); assert.ok(social.badges.length>=8); assert.equal(social.posts.length,5)
    const user = { ...owner,id:'CAI-'+String(target.id).padStart(4,'0') }
    const before = social.badges.length
    assert.equal(badgesRepository(db).snapshot(user).grants.length,before)
    assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0)
  })
  await t.test('un reinicio no duplica ni repone registros editados por coordinación', () => {
    const n = db.prepare('SELECT COUNT(*) AS n FROM publications').get()!.n
    assert.equal(seedExampleCommunity(db,assets,time).applied,false)
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM publications').get()!.n,n)
  })
  await t.test('la retirada conserva expedientes, publicaciones y comentarios reales', () => {
    assert.throws(()=>retireExampleCommunity(db,false))
    const samplePost=db.prepare('SELECT id FROM publications WHERE author_id IS NOT NULL AND author_id<>? LIMIT 1').get(Number(owner.id.slice(4)))!
    const comment=Number(db.prepare("INSERT INTO post_comments(publication_id,author_id,request_key,body,status,created_at) VALUES (?,?,?,'Comentario de una persona real que debe conservarse.','publicado',?)").run(samplePost.id!,Number(owner.id.slice(4)),randomUUID(),time.toISOString()).lastInsertRowid)
    const before=db.prepare('SELECT * FROM post_comments WHERE id=?').get(comment)
    retireExampleCommunity(db,true)
    assert.deepEqual(db.prepare('SELECT * FROM post_comments WHERE id=?').get(comment),before)
    assert.equal(leaderboardsRepository(db,()=>time).snapshot(owner).global.entries.length,0)
    assert.deepEqual(publications(db).feed(owner).map(x=>x.id),[own.id])
    assert.deepEqual(db.prepare('SELECT * FROM requests WHERE id=?').get(Number(owner.id.slice(4))),oldRequest)
    assert.equal(seedExampleCommunity(db,assets,time).applied,false)
  })
})

test('Carga autorizada al arranque: origen exacto, respaldo y ejecución única', async t => {
  const root=resolve('.local/tests');await mkdir(root,{recursive:true})
  const directory=await mkdtemp(join(root,'example-production-')),code=join(directory,'code'),data=join(directory,'data')
  await mkdir(code);await mkdir(data)
  const config=readRuntimeConfig({NODE_ENV:'production',CAI_PUBLIC_ORIGIN:exampleOrigin,CAI_DATA_DIR:data,CAI_TRUST_PROXY:'loopback'},code)
  assert.equal(await importExamplesAtStart(config),undefined)
  await assert.rejects(importExamplesAtStart({...config,policy:{mode:'production',publicOrigin:'https://otro.example.test',trustedProxy:'loopback'}},{dataset:exampleDataset,origin:exampleOrigin}))
  await prepareProductionDatabase(config,'example-admin@example.test','Contraseña ficticia de respaldo 2026')
  await t.test('crea una copia válida antes de añadir ejemplos',async()=>{
    const first=await importExamplesAtStart(config,{dataset:exampleDataset,origin:exampleOrigin})
    assert.equal(first?.applied,true);assert.ok(first && 'backupFile' in first && first.backupFile)
    assert.equal((await importExamplesAtStart(config,{dataset:exampleDataset,origin:exampleOrigin}))?.applied,false)
  })
})
