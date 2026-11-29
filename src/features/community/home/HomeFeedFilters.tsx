import { useId } from 'react'
import { useCommunity } from '../context'
import type { FeedFilter } from '../types'
import s from './home.module.css'

export function HomeFeedFilters({ photosOnly, onChange }: {
  photosOnly: boolean; onChange: (filter: FeedFilter, photos?: boolean) => void
}) {
  const { state } = useCommunity(), id = useId()
  return <div className={s.feedFilterControl}><label htmlFor={id}>Filtrar</label>
    <select id={id} value={photosOnly ? 'photos' : state.filter} onChange={event => {
      const value = event.target.value
      onChange(value === 'photos' ? 'recent' : value as FeedFilter, value === 'photos')
    }}><option value="recent">Más recientes</option><option value="achievements">Logros</option><option value="photos">Con fotos</option><option value="experiences">Experiencias</option><option value="celebrated">Más celebradas</option></select>
  </div>
}
