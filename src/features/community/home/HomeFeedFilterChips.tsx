import {Images,Layers,Sparkles} from 'lucide-react'
import {useCommunity} from '../context'
import type {FeedFilter} from '../types'
import s from './home.module.css'

export function HomeFeedFilters({photosOnly,onChange}:{photosOnly:boolean;onChange:(filter:FeedFilter,photos?:boolean)=>void}){
  const {state}=useCommunity()
  const selected=photosOnly?'photos':state.filter==='achievements'?'achievements':'recent'
  return <div className={s.feedChips} role="group" aria-label="Filtrar publicaciones"><button type="button" aria-pressed={selected==='recent'} onClick={()=>onChange('recent')}><Layers size={16} aria-hidden="true"/>Todo</button><button type="button" aria-pressed={selected==='achievements'} onClick={()=>onChange('achievements')}><Sparkles size={16} aria-hidden="true"/>Logros</button><button type="button" aria-pressed={selected==='photos'} onClick={()=>onChange('recent',true)}><Images size={16} aria-hidden="true"/>Fotos</button><span>Más recientes primero</span></div>
}
