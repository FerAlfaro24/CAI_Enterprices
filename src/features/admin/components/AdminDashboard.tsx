import { FileText, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router'
import type { LocalStudent, ReviewPost } from '../../../../server/contracts'
import { schoolClasses } from '../../../../shared/school-classes'
import s from '../admin.module.css'

export function AdminDashboard({ students, posts }: { students: LocalStudent[]; posts: ReviewPost[] }) {
  const active = students.filter(student => student.status === 'activo' && !student.restriction).length
  const published = posts.filter(post => post.status === 'publicada' && post.feedVisible !== false).length
  const classes = schoolClasses.map(label => ({ label, count: students.filter(student => student.program === label).length }))
  const other = students.length - classes.reduce((sum, item) => sum + item.count, 0)
  const distribution = other ? [...classes, { label: 'Por confirmar / anteriores', count: other }] : classes
  return <section className={s.dashboard} aria-labelledby="admin-dashboard-title">
    <div className={s.sectionTitle}><div><h2 id="admin-dashboard-title">Tu comunidad, de un vistazo</h2><p>Un resumen de los datos actuales.</p></div><Link to="/admin/alumnos" className={s.cardAction}>Ver alumnos <Users size={16} aria-hidden="true" /></Link></div>
    <div className={s.dashboardStats}>{[
      { label: 'Alumnos inscritos', value: students.length, detail: 'En toda la comunidad', icon: Users, tone: 'canela' },
      { label: 'Inscripciones activas', value: active, detail: 'Sin suspensión vigente', icon: ShieldCheck, tone: 'oliva' },
      { label: 'Publicaciones en Inicio', value: published, detail: 'De alumnos y equipo CAI', icon: FileText, tone: 'mostaza' },
    ].map(({ icon: Icon, ...item }) => <article key={item.label} className={s.dashboardStat} data-tone={item.tone}><span className={s.dashboardIcon}><Icon size={23} aria-hidden="true" /></span><div><p>{item.label}</p><strong>{item.value}</strong><span>{item.detail}</span></div></article>)}</div>
    <div className={s.dashboardClasses}><div><h3>Alumnos por clase</h3><p>Una sola comunidad, distintos idiomas.</p></div><div className={s.dashboardDistribution}>
      <div className={s.dashboardBar} aria-hidden="true">{distribution.map((item, index) => <span key={item.label} data-class={index} style={{ flex: item.count }} />)}</div>
      <ul>{distribution.map((item, index) => <li key={item.label}><i data-class={index} aria-hidden="true" />{item.label}<b>{item.count}</b></li>)}</ul>
    </div></div>
  </section>
}
