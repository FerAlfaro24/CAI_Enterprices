import { Link, useSearchParams } from 'react-router'
import { AdminRequestsPage } from './AdminRequestsPage'
import { AdminPostsPage } from './AdminPostsPage'
import { LearningReviews } from '../features/admin/components/LearningReviews'
import { isAchievementPost, reviewQueueCounts } from '../features/admin/reviewQueues'
import { useAdmin } from '../features/admin/state'
import s from '../features/admin/admin.module.css'

export function AdminReviewsPage(){
 const {connection}=useAdmin(),[params,setParams]=useSearchParams()
 if(!connection)return null
 const type=params.get('tipo')??'ingresos'
 const counts=reviewQueueCounts(connection.posts,connection.learningPending)
 const hasOtherAchievements=connection.posts.some(post=>!post.institutional&&post.learningId===undefined&&isAchievementPost(post))
 const tabs=[{id:'ingresos',label:'Ingresos',count:connection.requests.filter(item=>item.status==='pendiente').length},{id:'publicaciones',label:'Publicaciones',count:counts.publications},{id:'logros',label:'Logros',count:counts.achievements}]
 const selected=tabs.some(tab=>tab.id===type)?type:'ingresos'
 return <><header className={s['page-head']}><div><p className={s.eyebrow}>UNA BANDEJA, CADA DECISIÓN EN SU LUGAR</p><h1 className={s['page-title']}>Revisiones</h1><p className={s['page-lead']}>Comprueba el contenido, revisa las imágenes y decide. Los motivos para el alumno siguen siendo privados.</p></div></header><div className={s.hubTabs} role="group" aria-label="Bandejas de revisión">{tabs.map(tab=><button key={tab.id} type="button" aria-pressed={selected===tab.id} onClick={()=>setParams({tipo:tab.id})}>{tab.label}<span>{tab.count}</span></button>)}</div><div className={s.embedded} key={selected}>{selected==='ingresos'?<AdminRequestsPage/>:selected==='publicaciones'?<AdminPostsPage studentOnly reviewKind="publications"/>:<><LearningReviews onFailure={connection.handleFailure} onSaved={connection.refresh}/>{hasOtherAchievements&&<><h2 className={s['card-title']}>Otros logros compartidos</h2><AdminPostsPage studentOnly reviewKind="achievements"/></>}</>}</div>{connection.legacyPending>0&&<p className={s.adminFootnote}>{connection.legacyPending} solicitudes de insignias del sistema anterior · <Link to="/admin/configuracion?seccion=archivo">Revisar archivo histórico →</Link></p>}</>
}
