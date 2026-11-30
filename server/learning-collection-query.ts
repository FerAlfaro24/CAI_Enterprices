import type { Database } from './database.ts'
import type { LearningCollectionQuery } from './contracts.ts'
import { HttpError } from './validation.ts'

export function parseCollectionQuery(params: URLSearchParams): LearningCollectionQuery {
  const query = { q: (params.get('q') ?? '').trim(), category: params.get('category') ?? 'all', status: params.get('status') ?? 'all', sort: params.get('sort') ?? 'recent' }
  if (query.q.length > 120 || /[\p{Cc}\p{Cf}]/u.test(query.q) || !['all', 'reading', 'music', 'screen'].includes(query.category) || !['all', 'private', 'published', 'draft'].includes(query.status) || !['recent', 'oldest'].includes(query.sort)) throw new HttpError(400, 'Revisa los filtros de tu colección.')
  return query as LearningCollectionQuery
}

/** Solo identificadores del propietario ya autorizado. Filtros y recuentos abarcan toda su colección. */
export function queryLearningCollection(db: Database, owner: number, query: LearningCollectionQuery, before: number) {
  const published = "EXISTS(SELECT 1 FROM publications p WHERE p.id=a.publication_id AND p.status='publicada')"
  const where = ['a.student_id=?'], values: (string | number)[] = [owner]
  if (query.q) { where.push('instr(lower(a.title),lower(?))>0'); values.push(query.q) }
  if (query.category !== 'all') { where.push('a.category=?'); values.push(query.category) }
  if (query.status === 'draft') where.push("a.state='draft'")
  if (query.status === 'published') where.push(published)
  if (query.status === 'private') where.push('NOT '+published)
  const clause = where.join(' AND ')
  const filteredTotal = Number(db.prepare(`SELECT COUNT(*) n FROM learning_achievements a WHERE ${clause}`).get(...values)!.n)
  const counts = { all: 0, reading: 0, music: 0, screen: 0 }
  for (const row of db.prepare('SELECT category,COUNT(*) n FROM learning_achievements WHERE student_id=? GROUP BY category').all(owner)) {
    const category = row.category as 'reading' | 'music' | 'screen'
    counts[category] = Number(row.n); counts.all += Number(row.n)
  }
  const direction = query.sort === 'oldest' ? 'ASC' : 'DESC', comparison = query.sort === 'oldest' ? '>' : '<'
  const anchor=before?db.prepare('SELECT created_at FROM learning_achievements WHERE student_id=? AND id=?').get(owner,before):null
  if(before&&!anchor)throw new HttpError(409,'Tu colección cambió. Actualízala para continuar.')
  const time=anchor?.created_at??''
  const rows = db.prepare(`SELECT a.id FROM learning_achievements a WHERE ${clause} AND (?='' OR a.created_at${comparison}? OR (a.created_at=? AND a.id${comparison}?)) ORDER BY a.created_at ${direction},a.id ${direction} LIMIT 21`).all(...values,time,time,time,before)
  return { ids: rows.slice(0,20).map(row=>Number(row.id)), nextCursor: rows.length>20?Number(rows[19]!.id):null, counts, filteredTotal }
}
