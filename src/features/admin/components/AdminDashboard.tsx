import { ArrowUpRight, FileText, Inbox, ShieldCheck, TrendingUp, Users } from 'lucide-react'
import { Link } from 'react-router'
import type { LocalRequest, LocalStudent, ReviewPost } from '../../../../server/contracts'
import { schoolClasses } from '../../../../shared/school-classes'
import { connectedMetrics } from '../connectedMetrics'
import { Donut, Legend, LineChart } from './charts'
import s from '../admin.module.css'

export function AdminDashboard({ students, posts, requests, pending }: { students: LocalStudent[]; posts: ReviewPost[]; requests: LocalRequest[]; pending: number }) {
  const active = students.filter(student => student.status === 'activo' && !student.restriction).length
  const published = posts.filter(post => post.status === 'publicada' && post.feedVisible !== false).length
  const classes = schoolClasses.map(label => ({ label, count: students.filter(student => student.program === label).length }))
  const other = students.length - classes.reduce((sum, item) => sum + item.count, 0)
  const distribution = other ? [...classes, { label: 'Por confirmar / anteriores', count: other }] : classes
  const metrics = connectedMetrics(requests, students, posts)
  const series = [
    { label: 'Nuevos alumnos', color: 'var(--success-text)', values: metrics.students.slice(-4) },
    { label: 'Publicaciones creadas', color: 'var(--link-ink)', values: metrics.submitted.slice(-4) },
  ]
  const max = Math.max(4, Math.ceil(Math.max(0, ...series.flatMap(item => item.values)) / 4) * 4)
  const classColors = ['var(--brand-strong)', 'var(--success-text)', 'var(--dashboard-gold)', 'var(--muted)']
  return <section className={s.dashboard} aria-labelledby="admin-dashboard-title">
    <div className={s.sectionTitle}><div><p className={s.eyebrow}>EL PULSO DE CAI</p><h2 id="admin-dashboard-title">Así crece tu comunidad.</h2><p>Alumnos, historias y próximos pasos, en un mismo lugar.</p></div><Link to="/admin/alumnos" className={s.cardAction}>Ver alumnos <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
    <div className={s.dashboardStats}>{[
      { label: 'Alumnos inscritos', value: students.length, detail: 'En toda la comunidad', icon: Users, tone: 'canela', to: '/admin/alumnos?estado=todos' },
      { label: 'Inscripciones activas', value: active, detail: 'Sin suspensión vigente', icon: ShieldCheck, tone: 'oliva', to: '/admin/alumnos?estado=activo' },
      { label: 'Publicaciones en Inicio', value: published, detail: 'De alumnos y equipo CAI', icon: FileText, tone: 'mostaza', to: '/admin/comunidad' },
      { label: 'Pendientes de revisión', value: pending, detail: 'Ingresos, publicaciones y logros', icon: Inbox, tone: 'ciruela', to: '/admin/revisiones' },
    ].map(({ icon: Icon, ...item }) => <Link to={item.to} key={item.label} className={s.dashboardStat} data-tone={item.tone}><span className={s.dashboardIcon}><Icon size={23} aria-hidden="true" /></span><div><p>{item.label}</p><strong>{item.value}</strong><span>{item.detail}</span></div></Link>)}</div>
    <div className={s.dashboardCharts}>
      <article className={s.dashboardActivity}><div className={s.dashboardChartTitle}><div><p className={s.eyebrow}>MOVIMIENTO DE LA COMUNIDAD</p><h3>Más historias, más conexiones.</h3></div><TrendingUp size={28} aria-hidden="true" /></div><Legend items={series} /><LineChart title="Nuevos alumnos y publicaciones creadas por semana" labels={metrics.labels.slice(-4)} series={series} max={max} /><div className={s.dashboardChartNote}><span>Últimas 4 semanas · semana actual en curso</span><Link to="/admin/contenido">Ver contenido <ArrowUpRight size={16} aria-hidden="true" /></Link></div></article>
      <article className={s.dashboardLanguages}><div className={s.dashboardChartTitle}><div><p className={s.eyebrow}>DISTINTOS IDIOMAS, UN MISMO ESPACIO</p><h3>Alumnos por clase</h3></div><Users size={26} aria-hidden="true" /></div><Donut segments={distribution.map((item, index) => ({ label: item.label, value: item.count, color: classColors[index]! }))} center={{ value: students.length, label: 'alumnos inscritos' }} /><p className={s.dashboardLanguageNote}>{students.length ? 'Cada idioma suma nuevas voces a CAI.' : 'Las primeras inscripciones aparecerán aquí.'}</p></article>
    </div>
  </section>
}
