import { useSearchParams } from 'react-router'
import { AdminChallengesPage } from './AdminChallengesPage'
import { AdminBadgesPage } from './AdminBadgesPage'
import s from '../features/admin/admin.module.css'
export function AdminLearningPage(){
 const [params,setParams]=useSearchParams(),badges=params.get('tipo')==='insignias'
 return <><header className={s['page-head']}><div><p className={s.eyebrow}>APRENDER, PRACTICAR, RECONOCER</p><h1 className={s['page-title']}>Retos e insignias</h1><p className={s['page-lead']}>Las tres preguntas se renuevan solas. Las insignias de progreso se obtienen automáticamente; CAI otorga sus reconocimientos.</p></div></header><div className={s.hubTabs} role="group" aria-label="Gestionar aprendizaje"><button type="button" aria-pressed={!badges} onClick={()=>setParams({tipo:'retos'})}>Retos diarios</button><button type="button" aria-pressed={badges} onClick={()=>setParams({tipo:'insignias'})}>Insignias y reconocimientos</button></div><div className={s.embedded}>{badges?<AdminBadgesPage/>:<AdminChallengesPage/>}</div></>
}
