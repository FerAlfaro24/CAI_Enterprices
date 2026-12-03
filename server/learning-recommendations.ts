import type { Database } from './database.ts'
import { transaction } from './database.ts'
import { publications } from './publications.ts'
import type { LearningPrefill, LearningRecommendation, SavedLearning, StudentUser } from './contracts.ts'
import { HttpError, record } from './validation.ts'

export function learningRecommendations(db: Database) {
  const posts = publications(db), owner = (user: StudentUser) => Number(user.id.slice(4))
  const source = (user: StudentUser, id: string) => {
    const row = posts.visible(user, id)
    const learning = db.prepare('SELECT id,category,title FROM learning_achievements WHERE publication_id=?').get(row.id)
    if (!learning) throw new HttpError(404, 'Esta publicación no es una aventura de aprendizaje.')
    return { row, learning }
  }
  const saved = (user: StudentUser, id: number) => Boolean(db.prepare('SELECT 1 FROM learning_saved WHERE student_id=? AND publication_id=?').get(owner(user), id))
  const summary = (user: StudentUser, post: LearningRecommendation['post']): LearningRecommendation => ({ post,
    interested: Number(db.prepare("SELECT COUNT(*) AS n FROM learning_saved x JOIN students s ON s.request_id=x.student_id JOIN requests r ON r.id=x.student_id WHERE x.publication_id=? AND s.status='activo' AND r.status='aprobada'").get(Number(post.id.slice(4)))!.n), saved: saved(user, Number(post.id.slice(4))) })
  const available = (user: StudentUser, id: string) => {
    source(user, id)
    const post = posts.get(user, id)
    if (!post.learningCard) throw new HttpError(404, 'La recomendación ya no está disponible.')
    return summary(user, post)
  }
  return {
    available,
    discover(user: StudentUser, before = 0) {
      const entries = posts.feed(user).filter(post => post.learningCard && (!before || Number(post.id.slice(4)) < before)).sort((a, b) => Number(b.id.slice(4)) - Number(a.id.slice(4)))
      return { items: entries.slice(0, 6).map(post => summary(user, post)), nextCursor: entries.length > 6 ? Number(entries[5]!.id.slice(4)) : null }
    },
    list(user: StudentUser, before = 0, category = 'all'): { items: SavedLearning[]; nextCursor: number | null } {
      // Valida acceso incluso cuando la colección está vacía.
      posts.assertActive(user)
      if(!['all','reading','music','screen'].includes(category))throw new HttpError(400,'Revisa el tipo de aventura.')
      const student=owner(user),anchor=before?db.prepare('SELECT created_at FROM learning_saved WHERE student_id=? AND publication_id=?').get(student,before):null
      if(before&&!anchor)throw new HttpError(409,'Tu lista cambió. Actualízala para continuar.')
      const rows = db.prepare(`SELECT x.publication_id,x.created_at FROM learning_saved x WHERE x.student_id=? AND (?='' OR x.created_at<? OR (x.created_at=? AND x.publication_id<?)) AND (?='all' OR EXISTS(SELECT 1 FROM learning_achievements a WHERE a.publication_id=x.publication_id AND a.category=?)) ORDER BY x.created_at DESC,x.publication_id DESC LIMIT 21`).all(student,anchor?.created_at??'',anchor?.created_at??'',anchor?.created_at??'',before,category,category)
      return { items: rows.slice(0, 20).map(row => {
        const id = `PUB-${String(row.publication_id).padStart(4, '0')}`
        let recommendation: LearningRecommendation | null = null
        try { recommendation = available(user, id) } catch (error) { if (!(error instanceof HttpError) || error.status !== 404) throw error }
        return { publicationId: id, savedAt: String(row.created_at), recommendation }
      }), nextCursor: rows.length > 20 ? Number(rows[19]!.publication_id) : null }
    },
    set(user: StudentUser, id: string, value: unknown) {
      const data = record(value)
      if (Object.keys(data).length !== 1 || typeof data.saved !== 'boolean') throw new HttpError(400, 'Indica si quieres guardar esta aventura.')
      return transaction(db, () => {
        posts.assertActive(user)
        if (!/^PUB-\d{4,}$/.test(id) || !Number.isSafeInteger(Number(id.slice(4)))) throw new HttpError(404, 'No se encontró la aventura.')
        const sourceId = Number(id.slice(4))
        if (!data.saved) { db.prepare('DELETE FROM learning_saved WHERE student_id=? AND publication_id=?').run(owner(user), sourceId); return { saved: false } }
        source(user, id)
        if (!saved(user, sourceId) && Number(db.prepare('SELECT COUNT(*) AS n FROM learning_saved WHERE student_id=?').get(owner(user))!.n) >= 300) throw new HttpError(409, 'Tu lista tiene300 aventuras. Retira alguna para guardar otra.')
        db.prepare('INSERT OR IGNORE INTO learning_saved VALUES (?,?,?)').run(owner(user), sourceId, new Date().toISOString())
        return { saved: true }
      })
    },
    assertSource(user: StudentUser, id: string) {
      const value = source(user, id)
      if (!saved(user, value.row.id)) throw new HttpError(409, 'Guarda primero esta recomendación en Mi próxima aventura.')
      return Number(value.learning.id)
    },
    prefill(user: StudentUser, id: string): LearningPrefill {
      this.assertSource(user, id)
      const { post } = available(user, id), card = post.learningCard!
      return { publicationId: id, category: card.category, title: card.title,
        details: { ...(card.details.creator ? { creator: card.details.creator } : {}), ...(card.details.screenType ? { screenType: card.details.screenType } : {}) },
        images: (post.photos ?? []).slice(0, 1).map(image => ({ id: image.id, imagePath: image.imagePath, width: image.width, height: image.height })) }
    },
  }
}
