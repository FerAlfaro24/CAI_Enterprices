import { reviewQueueCounts } from '../features/admin/reviewQueues'
import { Link } from 'react-router'
import { ArrowUpRight, CheckCircle2, GraduationCap, Image, Inbox, Megaphone, ShieldCheck, Sparkles } from 'lucide-react'
import { useAdmin } from '../features/admin/state'
import s from '../features/admin/admin.module.css'

export function AdminPage() {
 const {connection}=useAdmin()
 if(!connection)return null
 const counts=reviewQueueCounts(connection.posts,connection.learningPending)
 const queues=[
  {label:'Ingresos',count:connection.requests.filter(item=>item.status==='pendiente').length,to:'/admin/revisiones?tipo=ingresos',icon:GraduationCap,description:'Comprueba la inscripción y aprueba el acceso.'},
  {label:'Publicaciones',count:counts.publications,to:'/admin/revisiones?tipo=publicaciones',icon:Inbox,description:'Revisa las historias que quieren compartir.'},
  {label:'Logros',count:counts.achievements,to:'/admin/revisiones?tipo=logros',icon:Sparkles,description:'Valida el aprendizaje y su opción de compartir.'},
 ]
 const total=queues.reduce((sum,item)=>sum+item.count,0)
 return <>
  <section className={s.workspaceHero}><div><p className={s.eyebrow}>COORDINACIÓN CAI</p><h1>Hola, {connection.user?.name}.</h1><p>{total?`Tienes ${total} ${total===1?'pendiente':'pendientes'} por revisar. Empecemos por ahí.`:'Todo al día. Tu comunidad sigue creciendo contigo.'}</p></div><span className={s.heroSeal} aria-hidden="true">{total?<Inbox size={42}/>:<CheckCircle2 size={42}/>}</span></section>
  <section aria-labelledby="admin-pending-title"><div className={s.sectionTitle}><div><h2 id="admin-pending-title">Lo que necesita tu atención</h2><p>Cada pendiente tiene su lugar. Abre una bandeja para resolverlo.</p></div><button type="button" className={s.btn} disabled={connection.busy} onClick={()=>{void connection.mutate({type:'reset'})}}>Actualizar</button></div><div className={s.attentionGrid}>{queues.map(({icon:Icon,...item})=><Link to={item.to} key={item.label} className={s.attentionCard} data-pending={item.count>0}><Icon size={25} aria-hidden="true"/><span className={s.attentionCount}>{item.count}</span><h3>{item.label}</h3><p>{item.description}</p><span className={s.cardAction}>{item.count?'Revisar pendientes':'Abrir bandeja'}<ArrowUpRight size={17} aria-hidden="true"/></span></Link>)}</div></section>
  <section aria-labelledby="admin-quick-title"><div className={s.sectionTitle}><div><h2 id="admin-quick-title">¿Qué necesitas hacer?</h2><p>Las tareas de siempre, a un paso.</p></div></div><div className={s.quickGrid}>{[
   {to:'/admin/crear-publicacion?tipo=aviso',title:'Publicar un aviso',detail:'Comunica lo importante en Inicio.',icon:Megaphone},
   {to:'/admin/crear-publicacion?tipo=album',title:'Crear un álbum',detail:'Guarda un encuentro en la Galería.',icon:Image},
   {to:'/admin/alumnos?acceso=pendiente',title:'Ayudar con el acceso',detail:'Consulta cuentas por activar y correos.',icon:GraduationCap},
   {to:'/admin/comunidad',title:'Moderar la comunidad',detail:'Revisa comentarios y suspensiones.',icon:ShieldCheck},
  ].map(({icon:Icon,...item})=><Link to={item.to} key={item.to}><span className={s.quickIcon}><Icon size={22} aria-hidden="true"/></span><div><strong>{item.title}</strong><p>{item.detail}</p></div><ArrowUpRight size={17} aria-hidden="true"/></Link>)}</div></section>
  <p className={s.adminFootnote}>{connection.students.length} alumnos inscritos · {connection.students.filter(item=>item.status==='activo'&&!item.restriction).length} con inscripción activa y sin suspensión · <Link to="/admin/alumnos">Abrir directorio →</Link></p>
 </>
}
