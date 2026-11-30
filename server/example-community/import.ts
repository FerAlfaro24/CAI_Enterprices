import { createHash, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import sharp from 'sharp'
import { transaction, type Database } from '../database.ts'
import { validateSubmission } from '../validation.ts'
import { challengesRepository, challengeDay } from '../challenges.ts'
import { badgesRepository } from '../badges.ts'
import { createProductionBackup } from '../production-backup.ts'
import { verifyLocalBackup } from '../verify-backup.ts'
import { checkProductionDatabase } from '../production-storage.ts'
import type { RuntimeConfig } from '../runtime-config.ts'
import type { ChallengeDefinition, StudentUser } from '../contracts.ts'
import { learningPublicationBody } from '../../shared/learning.ts'
import { exampleAlbums, exampleDataset, exampleOrigin, examplePeople, exampleWorks, exampleReplies, exampleScenes } from './data.ts'

const marker = exampleDataset + '.applied'
const stamp = (time: number) => new Date(time).toISOString()
export const exampleKey = (value: string) => {
  const hex = createHash('sha256').update(exampleDataset + ':' + value).digest('hex')
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-4${hex.slice(13,16)}-a${hex.slice(17,20)}-${hex.slice(20,32)}`
}
const key = exampleKey
type Image = { bytes: Buffer; width: number; height: number }
export type ExampleAssets = { portraits: Image[]; covers: Image[]; scenes: Record<string, Image> }

/** Pequeños WebP empaquetados privados, no URLs externas ni descargas en el arranque. */
export async function prepareExampleAssets(): Promise<ExampleAssets> {
  const decode = async (name: string, width: number, height?: number): Promise<Image> => {
    const source = await readFile(new URL(`./assets/${name}.webp`, import.meta.url))
    const result = await sharp(source, { limitInputPixels: 4_000_000 }).resize({ width, height, fit: height ? 'cover' : 'inside', withoutEnlargement: !height }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true })
    return { bytes: result.data, width: result.info.width, height: result.info.height }
  }
  const scenes: Record<string, Image> = {}
  for (const name of ['pigs', 'alice', 'music', 'cinema', 'journal', 'practice']) scenes[name] = await decode(name, 1000)
  const portraits: Image[] = [], covers: Image[] = []
  for (const person of examplePeople) {
    portraits.push(await decode(`portrait-${person.image}`, 512, 512))
    covers.push(await decode(['pigs','music','cinema','journal','practice','alice'][person.image % 6]!, 1600, 600))
  }
  return { portraits, covers, scenes }
}

/** Solo añade este conjunto. Ningún expediente, ajuste o publicación existente se actualiza. */
export function seedExampleCommunity(db: Database, assets: ExampleAssets, now = new Date()) {
  if (db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(marker)) return { applied: false as const, dataset: exampleDataset }
  if (![26,27].includes(Number(db.prepare('SELECT MAX(version) AS n FROM migrations').get()!.n))) throw Error('El conjunto requiere el esquema26 existente.')
  const admin = Number(db.prepare("SELECT id FROM admin_users WHERE role='admin' AND active=1 AND activated=1 ORDER BY id LIMIT 1").get()?.id)
  if (!admin) throw Error('El piloto debe tener coordinación preparada antes de añadir ejemplos.')
  if (assets.portraits.length !== 10 || assets.covers.length !== 10 || Object.keys(assets.scenes).length !== 6) throw Error('Faltan imágenes del conjunto.')
  const addedMedia = [...assets.portraits,...assets.covers,...Object.values(assets.scenes)].reduce((n,image) => n + image.bytes.length, 0)
  const profileBytes = Number(db.prepare('SELECT COALESCE(SUM(length(bytes)),0) AS n FROM profile_images').get()!.n)
  const learningBytes = Number(db.prepare('SELECT COALESCE(SUM(length(bytes)),0) AS n FROM learning_images').get()!.n)
  if (profileBytes + addedMedia > 100 * 1024 * 1024 || learningBytes + addedMedia * 12 > 128 * 1024 * 1024) throw Error('No hay capacidad suficiente para añadir el conjunto completo.')
  // Si falta el marcador pero existen claves propias, parar: nunca adoptar ni sobrescribir.
  if (db.prepare('SELECT 1 FROM requests WHERE idempotency_key=?').get(key('person:0'))) throw Error('Conjunto parcial: revisar el respaldo antes de continuar.')
  return transaction(db, () => {
    const users: StudentUser[] = [], posts: number[] = []
    const nowMs = now.getTime(), day = challengeDay(now)
    const noon = Date.parse(day + 'T18:00:00.000Z')
    const roles = ['Inglés', 'Francés', 'Español'] as const
    let achievements = 0, attempts = 0, commentCount = 0
    for (const [index, person] of examplePeople.entries()) {
      const joined = stamp(nowMs - (person.days + 18) * 86400000)
      const fullName = `${person.firstName} ${person.lastName}`
      const payload = validateSubmission({ className: roles[index % 3], firstName: person.firstName, lastName: person.lastName, birthDate: `${2002 - index}-03-14`, email: `persona-${index + 1}@cai-example.invalid`, displayName: fullName, avatarColor: person.color, visibility: 'privado', message: `Perfil ficticio de ejemplo: ${exampleDataset}. No contactar ni activar acceso.`, acceptRules: true, acceptPrivacy: false }, now)
      const id = Number(db.prepare("INSERT INTO requests(idempotency_key,email,payload,status,created_at) VALUES (?,?,?,'aprobada',?)").run(key('person:' + index), payload.email, JSON.stringify(payload), joined).lastInsertRowid)
      db.prepare('INSERT INTO students(request_id,joined_at) VALUES (?,?)').run(id, joined)
      const publicId = randomUUID()
      db.prepare('INSERT INTO public_profiles VALUES (?,?)').run(id, publicId)
      db.prepare('INSERT INTO audit_log(actor_id,request_id,action,created_at) VALUES (NULL,?,?,?)').run(id, exampleDataset + '.person', stamp(nowMs))
      for (const [kind, image] of [['avatar',assets.portraits[index]!],['cover',assets.covers[index]!]] as const) db.prepare('INSERT INTO profile_images VALUES (?,?,?,?,?,?)').run(randomUUID(), id, kind, image.bytes, image.width, image.height)
      const user: StudentUser = { id: `CAI-${String(id).padStart(4,'0')}`, publicId, role: 'student', name: fullName, displayName: fullName, program: payload.program, group: '', avatarColor: person.color }
      users.push(user)
      // Historial estático: mismo banco/reglas oficiales, con aciertos y fallos variados.
      const practiceDates: number[] = []
      for (let back = 0; practiceDates.length < person.days; back++) {
        if (back > 5 && index % 3 === 1 && back % 4 === 0) continue
        practiceDates.push(back)
      }
      for (const back of practiceDates.reverse()) {
        const date = new Date(noon - back * 86400000), dateKey = challengeDay(date)
        const calendar = challengesRepository(db, () => date).calendar(dateKey, 0)
        const answers = index === 9 ? 1 : 3
        for (const item of calendar.items.slice(0, answers)) {
          let assignment = db.prepare("SELECT id,content_json,revision,state FROM daily_challenges WHERE day=? AND program='' AND group_name='' AND slot=?").get(dateKey, item.slot)
          if (!assignment) {
            const q = item.question
            const inserted = db.prepare("INSERT INTO daily_challenges(day,program,group_name,slot,bank_id,content_json,state,source) VALUES (?,'','',?,?,?,'published','automatic')").run(dateKey, item.slot, q.id, JSON.stringify(q))
            assignment = { id: Number(inserted.lastInsertRowid), content_json: JSON.stringify(q), revision: 1, state: 'published' }
          }
          // No reactivar una actividad retirada por coordinación.
          if (assignment.state !== 'published') continue
          const q = JSON.parse(String(assignment.content_json)) as ChallengeDefinition
          const correct = (back * 7 + item.slot * 3 + index) % 10 < person.accuracy
          const answer = correct ? q.correctIndex : (q.correctIndex + 1) % q.options.length
          const at = stamp(Math.min(date.getTime() + index * 60000 + item.slot * 1000, nowMs - 3600000))
          db.prepare('INSERT INTO challenge_attempts(student_id,assignment_id,day,slot,answer_index,correct,points,created_at,request_key,fingerprint) VALUES (?,?,?,?,?,?,?,?,?,?)').run(id, assignment.id!, dateKey, item.slot, answer, Number(correct), correct ? 15 : 5, at, key(`answer:${index}:${dateKey}:${item.slot}`), JSON.stringify([assignment.id, assignment.revision, answer]))
          attempts++
        }
      }
      const categories = index === 0 ? ['reading','music','screen'] as const : [person.route]
      for (const category of categories) {
        const works = exampleWorks[category]
        const amount = index === 0 ? works.length : index < 7 ? 3 : index === 9 ? 1 : 2
        for (const [workIndex, work] of works.slice(0,amount).entries()) {
          const at = stamp(nowMs - (index * 95 + workIndex * 150 + (category === person.route ? 35 : 1500)) * 60000)
          const practice = work.practice + (index ? ` Mi siguiente paso: practicar diez minutos y contarlo sin leer mis notas. — ${person.firstName}` : '')
          const share = category === person.route && workIndex < (index === 0 ? 5 : 2)
          const body = learningPublicationBody({ practice, expression: work.expression, example: work.example }) + '\n\nContenido de ejemplo.'
          const publication = share ? Number(db.prepare("INSERT INTO publications(author_id,idempotency_key,title,body,category,program,group_name,status,created_at,published_at,audience) VALUES (?,?,?,?,'achievement',?,'','publicada',?,?,'community')").run(id, key(`post:${index}:${category}:${workIndex}`), work.title, body, payload.program, at, at).lastInsertRowid) : null
          if (publication) {
            posts.push(publication)
            db.prepare("INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,'publication.approve',?)").run(publication, at)
            db.prepare('INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,?,?)').run(publication, exampleDataset, at)
          }
          const achievement = Number(db.prepare("INSERT INTO learning_achievements(student_id,create_key,fingerprint,category,title,practice,expression,example,state,review,created_at,updated_at,validated_at,publication_id,reason) VALUES (?,?,?,?,?,?,?,?,'completed','approved',?,?,?,?,?)").run(id, key(`learning:${index}:${category}:${workIndex}`), exampleDataset, category, work.title, practice, work.expression, work.example, at, at, at, publication, 'Actividad ficticia preparada para mostrar el funcionamiento.').lastInsertRowid)
          const image = assets.scenes[work.image]!
          db.prepare('INSERT INTO learning_images VALUES (?,?,?,?,?,?)').run(randomUUID(), achievement, 0, image.bytes, image.width, image.height)
          db.prepare('INSERT INTO learning_audit(achievement_id,action,actor,reason,created_at) VALUES (?,?,?,?,?)').run(achievement, 'example.imported', exampleDataset, 'Registro sintético; no corresponde a una revisión real.', at)
          achievements++
        }
      }
    }
    // Álbumes propios: no se reutilizan ni cambian las fotos oficiales existentes.
    for (const [albumIndex, album] of exampleAlbums.entries()) {
      const at = stamp(nowMs - (5000 + albumIndex * 1440) * 60000)
      const publication = Number(db.prepare("INSERT INTO publications(admin_author_id,idempotency_key,title,body,category,program,group_name,status,created_at,published_at,audience,kind,show_in_gallery,content_fingerprint) VALUES (?,?,?,?,'experience','','','publicada',?,?,'community','album',0,?)").run(admin, key('album:' + albumIndex), album.title, album.description, at, at, exampleDataset).lastInsertRowid)
      posts.push(publication)
      for (const [position, scene] of album.images.entries()) {
        const image = assets.scenes[scene]!, imageId = randomUUID()
        db.prepare("INSERT INTO gallery_images(id,idempotency_key,fingerprint,title,description,category,alt,program,group_name,authorization_reference,created_by,created_at,bytes,width,height,byte_size,audience,draft) VALUES (?,?,?,?,?,?,?,'','',?,?,?,?,?,?,?,'community',0)").run(imageId, key(`gallery:${albumIndex}:${position}`), exampleDataset, `${album.title} · ${position + 1}`, album.description, album.category, exampleScenes[scene]!, exampleDataset + '; imágenes generadas, no alumnos ni instalaciones reales.', admin, at, image.bytes, image.width, image.height, image.bytes.length)
        db.prepare('INSERT INTO publication_images VALUES (?,?,?)').run(publication, imageId, position)
      }
      db.prepare('INSERT INTO publication_audit(publication_id,action,created_at) VALUES (?,?,?)').run(publication, exampleDataset, at)
    }
    for (const [postIndex, publication] of posts.entries()) {
      const owner = db.prepare('SELECT author_id,published_at FROM publications WHERE id=?').get(publication)!
      for (let offset = 1; offset <= 3 + postIndex % 4; offset++) {
        const user = users[(postIndex + offset) % users.length]!, student = Number(user.id.slice(4))
        if (student === owner.author_id) continue
        const at = stamp(Math.min(Date.parse(String(owner.published_at)) + offset * 60000, nowMs - 60000))
        const reaction = ['love','wellDone','congrats','amazing','funny'][(postIndex + offset) % 5]!
        db.prepare('INSERT INTO post_reactions(publication_id,student_id,reaction,revision,updated_at) VALUES (?,?,?,1,?)').run(publication, student, reaction, at)
        if (offset > 2 + postIndex % 2) continue
        const comment = Number(db.prepare("INSERT INTO post_comments(publication_id,author_id,request_key,body,status,created_at) VALUES (?,?,?,?,'publicado',?)").run(publication, student, key(`comment:${publication}:${student}`), exampleReplies[(postIndex + offset) % exampleReplies.length]!, at).lastInsertRowid)
        db.prepare('INSERT INTO comment_audit(comment_id,student_id,action,reason,created_at) VALUES (?,?,?,?,?)').run(comment, student, 'example.imported', exampleDataset, at)
        commentCount++
      }
    }
    for (const user of users) badgesRepository(db).synchronizeAutomatic(user)
    if (db.prepare('PRAGMA foreign_key_check').all().length) throw Error('No se conservó la integridad del conjunto; se canceló toda la carga.')
    db.prepare('INSERT INTO audit_log(actor_id,request_id,action,created_at) VALUES (NULL,NULL,?,?)').run(marker, stamp(nowMs))
    return { applied: true as const, dataset: exampleDataset, people: users.length, posts: posts.length, achievements, attempts, comments: commentCount, galleryImages: 6 }
  })
}

/** Autorización del titular29-11, únicamente para este piloto. Sin migración ni endpoint público. */
export async function importExamplesAtStart(config: RuntimeConfig, authorization?: { dataset: string; origin: string }) {
  if (!authorization) return
  if (authorization.dataset !== exampleDataset || authorization.origin !== exampleOrigin || config.policy.mode !== 'production' || config.policy.publicOrigin !== exampleOrigin) throw Error('Esta carga no está autorizada en otro sitio.')
  checkProductionDatabase(config,27)
  const db = new DatabaseSync(config.databasePath)
  try {
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;')
    if (db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(marker)) return { applied: false as const, dataset: exampleDataset }
    const backup = await createProductionBackup(config)
    const verified = await verifyLocalBackup(backup)
    if (verified.schema !== 27) throw Error('El respaldo previo no corresponde al esquema27.')
    const assets = await prepareExampleAssets()
    return { ...seedExampleCommunity(db, assets), backupFile: basename(backup) }
  } finally { db.close() }
}

/** Retirada reversible, solo con una petición futura del titular: no borra comentarios de alumnos reales. */
export function retireExampleCommunity(db: Database, confirmed: boolean) {
  if (!confirmed) throw Error('Confirma la retirada del conjunto de ejemplo.')
  if (!db.prepare('SELECT 1 FROM audit_log WHERE action=?').get(marker)) throw Error('Este conjunto no está instalado.')
  return transaction(db, () => {
    const at = new Date().toISOString()
    for (const index of examplePeople.keys()) {
      const person = db.prepare('SELECT id,email FROM requests WHERE idempotency_key=?').get(key('person:' + index))
      if (!person || person.email !== `persona-${index + 1}@cai-example.invalid`) throw Error('El conjunto cambió: no retirar expedientes ajenos.')
      db.prepare("UPDATE students SET status='suspendido',revision=revision+1 WHERE request_id=? AND status='activo'").run(person.id!)
    }
    for (const index of exampleAlbums.keys()) {
      const post = db.prepare('SELECT id FROM publications WHERE idempotency_key=? AND content_fingerprint=?').get(key('album:' + index), exampleDataset)
      if (post) db.prepare("UPDATE publications SET status='retirada',revision=revision+1 WHERE id=? AND status='publicada'").run(post.id!)
    }
    db.prepare('UPDATE gallery_images SET withdrawn_at=?,revision=revision+1 WHERE fingerprint=? AND withdrawn_at IS NULL').run(at, exampleDataset)
    db.prepare('INSERT INTO audit_log(action,created_at) VALUES (?,?)').run(exampleDataset + '.retired', at)
    return { retired: true, dataset: exampleDataset }
  })
}
