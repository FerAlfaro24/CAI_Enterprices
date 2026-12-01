import { OfficialMediaLoader } from '../features/admin/components/OfficialMediaLoader'
import { Link, useSearchParams } from 'react-router'
import { useAdmin } from '../features/admin/state'
import { CatalogSettings } from '../features/admin/components/CatalogSettings'
import { AdminPasswordForm } from '../features/admin/components/AdminPasswordForm'
import { AdminTeamSettings } from '../features/admin/components/AdminTeamSettings'
import { Switch } from '../features/admin/components/ui'
import { LocalNotices } from '../features/local-access/LocalNotices'
import { AdminBadgesPage } from './AdminBadgesPage'
import s from '../features/admin/admin.module.css'
const sections={participacion:'Participación',equipo:'Equipo',seguridad:'Mi seguridad',avanzado:'Herramientas avanzadas',archivo:'Archivo histórico'} as const
export function AdminSettingsPage(){
 const {connection}=useAdmin(),[params,setParams]=useSearchParams(),requested=params.get('seccion')??'participacion'
 const selected=requested==='grupos'?'avanzado':Object.hasOwn(sections,requested)?requested:'participacion',configuration=connection?.configuration
 return <><header className={s['page-head']}><div><p className={s.eyebrow}>CONTROLES DE LA COMUNIDAD</p><h1 className={s['page-title']}>Ajustes</h1><p className={s['page-lead']}>Participación, equipo y seguridad. Las herramientas de mantenimiento están separadas de las tareas diarias.</p></div></header><div className={s.hubTabs} role="group" aria-label="Apartados de ajustes">{Object.entries(sections).map(([id,label])=><button key={id} type="button" aria-pressed={selected===id} onClick={()=>setParams({seccion:id})}>{label}</button>)}</div>
 {selected==='participacion'&&configuration&&connection&&<section className={s.card}><h2>Participación de alumnos</h2><p className={s['card-sub']}>Pausar impide nuevas acciones; las cuentas y el contenido existente se conservan.</p>{([
 {key:'registrationOpen',label:'Recibir solicitudes de ingreso',description:'Permite registrarse. Las solicitudes existentes siguen disponibles para revisar.'},
 {key:'submissionsOpen',label:'Recibir publicaciones y logros',description:'Los alumnos pueden enviar contenido a revisión.'},
 {key:'reactionsOpen',label:'Permitir reacciones',description:'Permite nuevas reacciones y conserva los contadores actuales.'},
 {key:'commentsOpen',label:'Permitir comentarios',description:'Se publican directamente. Puedes moderarlos desde Moderación.'},
 ] as const).map(item=><Switch key={item.key} label={item.label} description={item.description} checked={configuration.settings[item.key]} disabled={connection.busy} onChange={value=>{void connection.saveControls({...configuration.settings,[item.key]:value})}}/>)}</section>}
 {selected==='equipo'&&<AdminTeamSettings/>}{selected==='seguridad'&&<AdminPasswordForm/>}
 {selected==='avanzado'&&<><section className={s.card}><h2>Recuperación de material oficial</h2><details className={s.advancedDetails}><summary>Abrir importador histórico de fotografías</summary><OfficialMediaLoader onSaved={async()=>{await connection?.refresh()}} onAccessLost={()=>connection?.requireLogin('Vuelve a entrar para gestionar el material oficial.')}/></details></section><section className={s.card}><h2>Registro interno de notificaciones</h2><p>Es seguimiento administrativo. No son los avisos de CAI del carrusel ni la bandeja personal del alumno.</p><details className={s.advancedDetails}><summary>Abrir registro de notificaciones</summary><LocalNotices onAccessLost={connection?.refresh}/></details></section><section className={s.card}><h2>Catálogo histórico de programas y grupos</h2><p>Se conserva para inscripciones anteriores. Los nuevos alumnos se organizan por Inglés, Francés o Español en <Link to="/admin/alumnos">Alumnos</Link>.</p><details className={s.advancedDetails}><summary>Gestionar catálogo anterior</summary><CatalogSettings/></details></section></>}
 {selected==='archivo'&&<div className={s.embedded}><p className={s.archiveNotice}>Solicitudes del sistema anterior. Las insignias actuales se obtienen por sus requisitos o por reconocimiento de CAI; los nuevos logros se atienden en <Link to="/admin/revisiones?tipo=logros">Revisiones</Link>.</p><AdminBadgesPage archive/></div>}
 </>
}
