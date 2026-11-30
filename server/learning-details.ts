import type { Database } from './database.ts'
import type { LearningCategory, LearningDetails, LearningCardData } from './contracts.ts'
import { HttpError, record } from './validation.ts'

const common = ['creator', 'recommendation']
const categoryKeys = { reading: ['readingAmount', 'favoriteQuote'], music: ['practiceModes'], screen: ['screenType', 'season', 'episode', 'watchScope', 'audioLanguage', 'subtitlesLanguage'] }
export function validateLearningDetails(value: unknown, category: LearningCategory): LearningDetails {
  const data = record(value ?? {}), allowed = [...common, ...categoryKeys[category]]
  const result: Record<string, string | string[]> = {}
  for (const [key, input] of Object.entries(data)) {
    if (!allowed.includes(key)) throw new HttpError(400, 'Revisa los detalles de esta actividad.')
    if (key === 'practiceModes') {
      if (!Array.isArray(input) || input.length > 5 || input.some(mode => !['Escuché', 'Leí la letra', 'Canté', 'Repetí frases', 'Traduje palabras'].includes(mode)) || new Set(input).size !== input.length) throw new HttpError(400, 'Revisa cómo practicaste con la música.')
      result[key] = input as string[]
    } else {
      const max = key === 'recommendation' ? 1000 : key === 'favoriteQuote' ? 300 : 200
      if (typeof input !== 'string' || input.trim().length > max || /[\p{Cc}\p{Cf}]/u.test(input.replace(/[\n\r\t]/g, ''))) throw new HttpError(400, 'Revisa la longitud de los detalles opcionales.')
      if (key === 'screenType' && !['', 'movie', 'series'].includes(input)) throw new HttpError(400, 'Elige película o serie.')
      if (input.trim()) result[key] = input.trim()
    }
  }
  return result as LearningDetails
}
export function learningDetails(db: Database, id: number): LearningDetails {
  const row = db.prepare('SELECT details FROM learning_details WHERE achievement_id=?').get(id)
  return row ? JSON.parse(String(row.details)) as LearningDetails : {}
}
/** El logro compartido queda bloqueado por la revisión existente; no se proyectan motivos ni origen. */
export function publicLearningCard(db: Database, publication: number): LearningCardData | undefined {
  const row = db.prepare('SELECT id,category,title,practice,expression,example FROM learning_achievements WHERE publication_id=?').get(publication)
  return row ? { category: row.category as LearningCategory, title: String(row.title), practice: String(row.practice), expression: String(row.expression), ...(row.example ? {example:String(row.example)} : {}), details: learningDetails(db, Number(row.id)) } : undefined
}
