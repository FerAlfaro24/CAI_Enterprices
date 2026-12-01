import { Link, useSearchParams } from 'react-router'
import { AdminRequestsPage } from './AdminRequestsPage'
import { AdminPostsPage } from './AdminPostsPage'
import { LearningReviews } from '../features/admin/components/LearningReviews'
import { useAdmin } from '../features/admin/state'
import s from '../features/admin/admin.module.css'

export function AdminReviewsPage(){
 const {connection}=useAdmin(),[params,setParams]=useSearchParams()
 if(!connection)return null
 const type=params.get('tipo')??'ingresos'
 const tabs=[{id:'ingresos',label:'Ingresos',count:connection.requests.filter(item=>item.status==='pendiente').length},{id:'publicaciones',label:'Publicaciones',count:connection.posts.filter(item=>!item.institutional&&item.status==='pendiente').length},{id:'logros',label:'Logros',count:connection.learningPending}]
 const selected=tabs.some(tab=>tab.id===type)?type:'ingresos'
 return <><header className={s['page-head']}><div><p className={s.eyebrow}>UNA BANDEJA, CADA DECISIÓN EN SU LUGAR</p><h1 className={s['page-title']}>Revisiones</h1><p className={s['page-lead']}>Comprueba el contenido, revisa las imágenes y decide. Los motivos para el alumno siguen siendo privados.</p></div></header><div className={s.hubTabs} role="group" aria-label="Bandejas de revisión">{tabs.map(tab=><button key={tab.id} type="button" aria-pressed={selected===tab.id} onClick={()=>setParams({tipo:tab.id})}>{tab.label}<span>{tab.count}</span></button>)}</div><div className={s.embedded} key={selected}>{selected==='ingresos'?<AdminRequestsPage/>:selected==='publicaciones'?<AdminPostsPage studentOnly/>:<LearningReviews onFailure={connection.handleFailure} onSaved={connection.refresh}/>}</div>{connection.legacyPending>0&&<p className={s.adminFootnote}>{connection.legacyPending} solicitudes de insignias del sistema anterior · <Link to="/admin/configuracion?seccion=archivo">Revisar archivo histórico →</Link></p>}</>
}
