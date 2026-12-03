import { learningPublicationLimits } from '../shared/learning.ts'
import { publicLearningCard } from './learning-details.ts'
import { publicationPhotos } from './community-media.ts'
import { transaction, type Database } from './database.ts'
import { ageAt, HttpError, record } from './validation.ts'
import { queueNotice } from './notices.ts'
import { publicProfileId } from './public-profiles.ts'
import { profileAppearance } from './profile-media.ts'
import { administration } from './administration.ts'
import { reactionSummary, saveReaction } from './reactions.ts'
import { publicationCategories, publicationLimits, type OwnPost, type PublicationDecision, type PublicationDraft, type PublicationStatus, type PublishedPost, type ReviewPost, type StudentUser, type Submission } from './contracts.ts'

type Row = {
  id: number; author_id: number; admin_author_id:number|null; audience:'group'|'community'; kind:'story'|'notice'|'album';show_in_gallery:number;feed_visible:number;highlighted:number;expires_at:string|null; title: string; body: string; category: PublicationDraft['category']; status: PublicationStatus
  program: string; group_name: string; created_at: string; published_at: string | null; reason: string | null; revision: number
  payload: string; student_status: string | null; request_status: string; comments_open:number;badge_grant_id:number|null
}
const select = `SELECT p.*, r.payload, r.status AS request_status, s.status AS student_status FROM publications p
  LEFT JOIN requests r ON r.id = p.author_id LEFT JOIN students s ON s.request_id = p.author_id`
const folio = (id: number) => `PUB-${String(id).padStart(4, '0')}`
function idOf(id: string, prefix: string) {
  if (!new RegExp(`^${prefix}-\\d{4,}$`).test(id) || !Number.isSafeInteger(Number(id.slice(4)))) throw new HttpError(404, 'No se encontró la publicación.')
  return Number(id.slice(4))
}
function field(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max || [...value].some((char) => char.charCodeAt(0) < 32 && ![9, 10, 13].includes(char.charCodeAt(0)))) throw new HttpError(400, `Revisa ${label}: debe tener entre ${min} y ${max} caracteres.`)
  return value.trim()
}
export function validatePublication(value: unknown, source: 'story' | 'learning' = 'story'): PublicationDraft {
  const limits = source === 'learning' ? learningPublicationLimits : publicationLimits
  const data = record(value)
  if (Object.keys(data).some((key) => !['title', 'body', 'category','badgeGrantId'].includes(key))) throw new HttpError(400, 'La publicación contiene datos no admitidos.')
  if(data.badgeGrantId!==undefined&&(typeof data.badgeGrantId!=='string'||!/^BDG-\d{4,}$/.test(data.badgeGrantId)||!Number.isSafeInteger(Number(data.badgeGrantId.slice(4)))||data.category!=='achievement'))throw new HttpError(400,'Solo puedes compartir una insignia válida como logro.')
  if (typeof data.category !== 'string' || !Object.hasOwn(publicationCategories, data.category)) throw new HttpError(400, 'Elige Logro o Experiencia.')
  return { title: field(data.title, 'el título', limits.titleMin, limits.titleMax),
    body: field(data.body, 'el texto', limits.bodyMin, limits.bodyMax), category: data.category as PublicationDraft['category'],...(data.badgeGrantId?{badgeGrantId:data.badgeGrantId as string}:{}) }
}
function publicPost(db: Database, row: Row): PublishedPost {
  const institutional=row.admin_author_id!==null
  const profile = institutional ? null : JSON.parse(row.payload) as Submission
  const grant=row.badge_grant_id?db.prepare("SELECT badge_json,awarded_at FROM badge_grants WHERE id=? AND student_id=? AND status='active'").get(row.badge_grant_id,row.author_id):undefined
  const badge=grant?JSON.parse(String(grant.badge_json)) as {id:string;title:string}:null
  const learning=db.prepare('SELECT id FROM learning_achievements WHERE publication_id=?').get(row.id),photos=publicationPhotos(db,row.id)
  return { id: folio(row.id), title: row.title, body: row.body, category: row.category, ...(learning ? { learningCard: publicLearningCard(db, row.id) } : {}),
    author: institutional ? {id:'cai-team',displayName:'Equipo CAI',avatarColor:'#1f56d6'} : { id: publicProfileId(db, row.author_id), displayName: profile!.displayName, avatarColor: profile!.avatarColor, ...profileAppearance(db, row.author_id) }, ...(institutional?{institutional:true,kind:row.kind,audience:row.audience,highlighted:row.highlighted===1,expiresAt:row.expires_at,showInGallery:row.show_in_gallery===1,feedVisible:row.feed_visible===1,photos:publicationPhotos(db,row.id)}:{}), ...(photos.length?{photos}:{}), ...(learning?{learningId:Number(learning.id)}:{}), createdAt: row.created_at, publishedAt: row.published_at, commentsOpen:row.comments_open===1,...(grant&&badge?{recognition:{badgeId:badge.id,title:badge.title,awardedAt:String(grant.awarded_at)}}:{}) }
}

export function publications(db: Database) {
  const ownPost = (row: Row): OwnPost => ({ ...publicPost(db, row), status: row.status, revision: row.revision, reason: row.reason })
  const audit = (id: number, action: string, admin: number | null, student: number | null) => db.prepare('INSERT INTO publication_audit(publication_id,admin_id,student_id,action,created_at) VALUES (?,?,?,?,?)').run(id, admin, student, action, new Date().toISOString())
  const activeProfile = (user: StudentUser) => {
    const row = db.prepare("SELECT r.payload FROM requests r JOIN students s ON s.request_id = r.id WHERE r.id = ? AND r.status = 'aprobada' AND s.status = 'activo'").get(idOf(user.id, 'CAI')) as { payload: string } | undefined
    if (!row) throw new HttpError(401, 'Tu acceso no está disponible. Consulta con CAI.')
    return JSON.parse(row.payload) as Submission
  }
  const available = (row: Row) => {
    if(row.admin_author_id!==null)return true
    const profile = JSON.parse(row.payload) as Submission
    return row.request_status === 'aprobada' && row.student_status === 'activo' && (row.audience === 'community' || (profile.group !== 'Por asignar' && profile.program === row.program && profile.group === row.group_name))
  }
  const visible = (user:StudentUser,id:string) => {
    const profile = activeProfile(user)
    const row = db.prepare(`${select} WHERE p.id = ?`).get(idOf(id, 'PUB')) as Row | undefined
    if (!row || row.feed_visible===0 || row.status !== 'publicada' || !available(row) || (row.expires_at && row.expires_at<=new Date().toISOString()) || (row.audience!=='community' && (profile.group === 'Por asignar' || row.program !== profile.program || row.group_name !== profile.group))) throw new HttpError(404, 'Esta publicación ya no está disponible para tu cuenta.')
    return row
  }
  return {
    visible,
    assertActive: activeProfile,
    get(user: StudentUser, id: string) { return publicPost(db, visible(user, id)) },
    institutional():ReviewPost[]{return (db.prepare(`${select} WHERE p.admin_author_id IS NOT NULL ORDER BY p.id DESC`).all() as Row[]).map(row=>({...ownPost(row),studentId:'',studentName:'Equipo CAI',program:row.program,group:row.group_name,authorActive:true,authorIsMinor:false}))},
    create(user: StudentUser, draft: PublicationDraft, key: string): OwnPost {
      return transaction(db, () => {
        const profile = activeProfile(user)
        const author = idOf(user.id, 'CAI')
        const existing = db.prepare(`${select} WHERE p.author_id = ? AND p.idempotency_key = ?`).get(author, key) as Row | undefined
        if (existing) {
          if (existing.title !== draft.title || existing.body !== draft.body || existing.category !== draft.category||(existing.badge_grant_id??null)!==(draft.badgeGrantId?Number(draft.badgeGrantId.slice(4)):null)) throw new HttpError(409, 'Este envío ya se recibió con otros datos. Actualiza tus publicaciones antes de continuar.')
          return ownPost(existing)
        }
        if (!administration(db).settings().submissionsOpen) throw new HttpError(409, 'CAI pausó los nuevos envíos. Puedes consultar tus historias y retirar publicaciones existentes.')
        const badgeGrant=draft.badgeGrantId?Number(draft.badgeGrantId.slice(4)):null
        if(badgeGrant){
          if(!db.prepare("SELECT id FROM badge_grants WHERE id=? AND student_id=? AND status='active'").get(badgeGrant,author))throw new HttpError(409,'La insignia debe ser tuya y estar activa para compartirla.')
          if(db.prepare("SELECT id FROM publications WHERE badge_grant_id=? AND status IN ('pendiente','publicada')").get(badgeGrant))throw new HttpError(409,'Ya tienes una historia de esta insignia publicada o en revisión. Consulta Mis publicaciones.')
        }
        const result = db.prepare('INSERT INTO publications(audience,author_id,idempotency_key,title,body,category,program,group_name,created_at,badge_grant_id) VALUES (?,?,?,?,?,?,?,?,?,?)').run('community', author, key, draft.title, draft.body, draft.category, profile.program, profile.group, new Date().toISOString(),badgeGrant)
        const id = Number(result.lastInsertRowid)
        audit(id, 'publication.submitted', null, author)
        return ownPost(db.prepare(`${select} WHERE p.id = ?`).get(id) as Row)
      })
    },
    communityForAdmin(before=0):PublishedPost[] {
      return (db.prepare(`${select} WHERE p.audience='community' AND p.status='publicada' AND (p.admin_author_id IS NOT NULL OR (r.status='aprobada' AND s.status='activo')) AND (p.expires_at IS NULL OR p.expires_at>?) AND (?=0 OR p.id<?) ORDER BY p.id DESC LIMIT 21`).all(new Date().toISOString(),before,before) as Row[]).filter(available).map(row=>publicPost(db,row))
    },
    feed(user: StudentUser): PublishedPost[] {
      const profile = activeProfile(user)
      return (db.prepare(`${select} WHERE p.status = 'publicada' AND p.feed_visible=1 AND (p.expires_at IS NULL OR p.expires_at>?) AND (p.audience='community' OR (p.program=? AND p.group_name=? AND p.group_name<>'Por asignar')) ORDER BY p.published_at DESC,p.id DESC`).all(new Date().toISOString(),profile.program,profile.group) as Row[]).filter(available).map(row=>({...publicPost(db,row),engagement:reactionSummary(db,row.id,idOf(user.id,'CAI'),row.program,row.group_name,row.audience==='community')}))
    },
    react(user: StudentUser, id: string, value: unknown, key: string) {
      transaction(db, () => {
        const row = visible(user,id)
        saveReaction(db, row.id, idOf(user.id, 'CAI'), value, key, administration(db).settings().reactionsOpen)
      })
    },
    mine(user: StudentUser): OwnPost[] {
      activeProfile(user)
      return (db.prepare(`${select} WHERE p.author_id = ? ORDER BY p.id DESC`).all(idOf(user.id, 'CAI')) as Row[]).map(ownPost)
    },
    withdraw(user: StudentUser, id: string, revision: number) {
      transaction(db, () => {
        activeProfile(user)
        const author = idOf(user.id, 'CAI')
        const row = db.prepare(`${select} WHERE p.id = ? AND p.author_id = ?`).get(idOf(id, 'PUB'), author) as Row | undefined
        if (!row) throw new HttpError(404, 'No se encontró la publicación.')
        if (row.revision !== revision || row.status === 'retirada') throw new HttpError(409, 'La publicación cambió. Actualiza tus publicaciones antes de continuar.')
        db.prepare("UPDATE publications SET status = 'retirada', reason = NULL, published_at = NULL, revision = revision + 1 WHERE id = ?").run(row.id)
        audit(row.id, 'publication.withdrawn', null, author)
      })
    },
    review(): ReviewPost[] {
      return (db.prepare(`${select} WHERE p.admin_author_id IS NULL ORDER BY p.id DESC`).all() as Row[]).map((row) => {
        const profile = JSON.parse(row.payload) as Submission
        return { ...ownPost(row), studentId: `CAI-${String(row.author_id).padStart(4, '0')}`, studentName: `${profile.firstName} ${profile.lastName}`,
          program: row.program, group: row.group_name, authorActive: available(row), authorIsMinor: ageAt(profile.birthDate) < 18 }
      })
    },
    decide(id: string, revision: number, decision: PublicationDecision, admin: number, reason?: unknown, confirmed?: unknown) {
      transaction(db, () => {
        const row = db.prepare(`${select} WHERE p.id = ?`).get(idOf(id, 'PUB')) as Row | undefined
        if (!row) throw new HttpError(404, 'No se encontró la publicación.')
        if (row.revision !== revision) throw new HttpError(409, 'Otra persona revisó esta publicación. Actualiza antes de decidir.')
        if (row.status === 'retirada') throw new HttpError(409, 'Esta publicación fue eliminada de la comunidad. No se puede volver a publicar.')
        if (decision === 'withdraw') {
          if (row.admin_author_id !== null || row.status !== 'publicada') throw new HttpError(409, 'Solo puedes eliminar una publicación de alumno ya publicada.')
          if (confirmed !== true) throw new HttpError(400, 'Confirma que quieres eliminar esta publicación de la comunidad.')
          const explanation = field(reason, 'el motivo de eliminación', 5, 240)
          db.prepare("UPDATE publications SET status='retirada',reason=?,published_at=NULL,revision=revision+1 WHERE id=?").run(explanation,row.id)
          audit(row.id,'publication.withdraw',admin,null)
          // La validación privada y las insignias no se borran al ocultar una publicación.
          queueNotice(db,row.author_id,'Publicación eliminada de la comunidad','CAI eliminó una publicación. Consulta Mis publicaciones para ver el motivo privado.','publication-review')
          return
        }
        if (decision === 'undo' ? row.status === 'pendiente' : row.status !== 'pendiente') throw new HttpError(409, 'El estado de la publicación cambió. Actualiza antes de decidir.')
        if (decision === 'approve') {
          if(row.badge_grant_id&&!db.prepare("SELECT id FROM badge_grants WHERE id=? AND student_id=? AND status='active'").get(row.badge_grant_id,row.author_id))throw new HttpError(409,'La insignia fue retirada. Revisa su concesión antes de publicar la historia.')
          if (!available(row)) throw new HttpError(409, 'El autor debe tener acceso activo y conservar el programa y grupo de esta publicación.')
          if (confirmed !== true) throw new HttpError(400, 'Confirma que revisaste el contenido y la privacidad antes de publicar.')
        }
        if(decision!=='reject'&&row.badge_grant_id&&db.prepare("SELECT id FROM publications WHERE badge_grant_id=? AND id!=? AND status IN ('pendiente','publicada')").get(row.badge_grant_id,row.id))throw new HttpError(409,'Ya hay otra historia de esta insignia publicada o en revisión.')
        const explanation = decision === 'reject' ? field(reason, 'el motivo del rechazo', 5, 240) : null
        db.prepare('UPDATE publications SET status = ?, reason = ?, published_at = ?, revision = revision + 1 WHERE id = ?').run(decision === 'approve' ? 'publicada' : decision === 'reject' ? 'rechazada' : 'pendiente', explanation, decision === 'approve' ? new Date().toISOString() : null, row.id)
        audit(row.id, `publication.${decision}`, admin, null)
        const learning=db.prepare('SELECT id,validated_at FROM learning_achievements WHERE publication_id=?').get(row.id)
        if(learning){
          const state=learning.validated_at?'approved':decision==='approve'?'approved':decision==='reject'?'changes':'pending'
          const learningReason=decision==='approve'&&reason!==undefined?field(reason,'el motivo privado',8,280):explanation
          db.prepare('UPDATE learning_achievements SET review=?,reason=?,validated_at=COALESCE(validated_at,?),revision=revision+1 WHERE id=?').run(state,learningReason,decision==='approve'?new Date().toISOString():null,Number(learning.id))
          db.prepare('INSERT INTO learning_audit(achievement_id,action,actor,reason,created_at) VALUES (?,?,?,?,?)').run(Number(learning.id),'publication.'+decision,'ADMIN-'+admin,learningReason,new Date().toISOString())
        }

        queueNotice(db, row.author_id, 'Revisión de tu publicación', 'CAI actualizó la revisión de una publicación. Entra en Mis publicaciones para consultar su estado y las indicaciones.','publication-review')
      })
    },
  }
}
