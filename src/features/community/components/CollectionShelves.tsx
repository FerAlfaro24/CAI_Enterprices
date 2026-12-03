import { BookOpen, Clapperboard, Music2, Plus } from 'lucide-react'
import type { LearningCategory } from '../../../../server/contracts'
import s from './personalSpace.module.css'

export type ShelfItem = { id: string; category: LearningCategory; title: string; cover?: string; draft?: boolean; onOpen: () => void }
const shelves = [
  { category: 'reading', title: 'Mi biblioteca', hint: 'Historias que dejan huella.', Icon: BookOpen },
  { category: 'music', title: 'Mi colección musical', hint: 'Palabras que suenan diferente.', Icon: Music2 },
  { category: 'screen', title: 'Mi filmoteca', hint: 'Otras vidas, nuevas palabras.', Icon: Clapperboard },
] as const

/** Solo recibe obras ya autorizadas por su contenedor; no consulta datos privados. */
export function CollectionShelves({ items, own, onCreate, preview = false, category = 'all' }: { category?: 'all' | LearningCategory; items: ShelfItem[]; own: boolean; onCreate?: (category: LearningCategory) => void; preview?: boolean }) {
  return <div className={s.shelves}>{shelves.filter(shelf=>category==='all'||shelf.category===category).map(({ category, title, hint, Icon }) => {
    const works = items.filter(item => item.category === category)
    return <section key={category} className={s.shelf} data-category={category} aria-label={title}>
      <header><div><h2><Icon size={21} aria-hidden="true" />{own ? title : title.replace('Mi ', 'Su ')}</h2><p>{hint}</p></div>{own && onCreate && <button className={s.addWork} type="button" aria-label={`Registrar ${category === 'reading' ? 'lectura' : category === 'music' ? 'música' : 'película o serie'}`} onClick={() => onCreate(category)}><Plus size={19} aria-hidden="true" /></button>}</header>
      {works.length ? <div className={s.shelfWorks}>{works.slice(0, preview ? 4 : works.length).map((item, index) => <button type="button" key={item.id} className={s.work} data-tone={index % 4} onClick={item.onOpen} aria-label={`Abrir ${item.title}${item.draft ? ', borrador privado' : ''}`}>
        <span className={s.workArt}><span className={s.record} aria-hidden="true" /><span className={s.workCover}>{item.cover ? <img src={item.cover} alt="" loading="lazy" /> : <span className={s.typeCover}><Icon size={24} aria-hidden="true" /><strong>{item.title}</strong></span>}</span></span>
        <strong className={s.workTitle}>{item.title}</strong>{item.draft && <small>Borrador</small>}
      </button>)}</div> : <div className={s.emptyShelf}><Icon size={30} strokeWidth={1.3} aria-hidden="true" /><p>{own ? 'Tu próxima historia tiene un lugar aquí.' : 'Todavía no hay obras compartidas de esta categoría.'}</p>{own && onCreate && <button type="button" onClick={() => onCreate(category)}>Registrar mi primer descubrimiento ↗</button>}</div>}
      {preview && works.length > 4 && <p className={s.shelfHint}>Una muestra de tus descubrimientos. Encuentra el resto en Colección.</p>}
    </section>
  })}</div>
}
