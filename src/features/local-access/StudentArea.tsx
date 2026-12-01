import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, Check, CheckCircle2, ChevronRight, GraduationCap, Languages, LockKeyhole, LogOut, RefreshCw, Search, Sparkles, Users, X } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import { ThemeSelector } from '../../components/ThemeSelector'
import { isSchoolClass, schoolClasses } from '../../../shared/school-classes'
import type { Classmate } from '../../../server/contracts'
import { ApiError, studentApi, type StudentUser } from './api'
import s from './enrollment.module.css'

type ClassFilter = 'all' | 'other' | typeof schoolClasses[number]
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').trim()
const initials = (value: string) => value.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('')

function EnrollmentArtwork() {
  return <svg viewBox="0 0 400 260" fill="none" aria-hidden="true"><circle cx="235" cy="139" r="102" fill="#EABA57" opacity=".24"/><path d="M96 203q105-22 223 0" stroke="#F4CF78" strokeWidth="4" strokeLinecap="round"/><g transform="rotate(-9 209 140)"><rect x="117" y="37" width="171" height="185" rx="16" fill="#7F3028"/><rect x="126" y="29" width="171" height="185" rx="15" fill="#F5D899"/><rect x="139" y="29" width="11" height="185" fill="#CF793F"/><path d="M171 78h88M171 95h66M171 163h80M171 178h57" stroke="#B78B52" strokeWidth="4" strokeLinecap="round"/><path d="m172 128 12 12 24-29" stroke="#59704A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/><path d="M253 29v35l-10-8-10 8V29" fill="#BC4833"/></g><g transform="rotate(19 316 144)"><path d="M306 74h19v111l-9 21-10-21V74Z" fill="#EFA93E"/><path d="m306 185 10 21 9-21" fill="#F9E4BD"/><path d="m313 200 3 6 3-6" fill="#4B3428"/><rect x="306" y="64" width="19" height="22" rx="5" fill="#EBA48D"/></g><path d="m81 77 5 13 14 4-14 5-5 13-5-13-13-5 13-4 5-13Z" fill="#F9D783"/><path d="m331 36 3 8 9 3-9 3-3 9-3-9-8-3 8-3 3-8Z" fill="#F9D783"/><path d="m91 156-12 8m6-28-15-2m241 91 9 10m8-22 14 2" stroke="#F5BB5B" strokeWidth="4" strokeLinecap="round"/></svg>
}

export function StudentArea() {
  const [user, setUser] = useState<StudentUser | null>(null)
  const [members, setMembers] = useState<Classmate[]>([])
  const [checking, setChecking] = useState(true), [refreshing, setRefreshing] = useState(false), [busy, setBusy] = useState(false)
  const [error, setError] = useState(''), [directoryError, setDirectoryError] = useState(''), [message, setMessage] = useState('')
  const [filter, setFilter] = useState<ClassFilter>('all'), [search, setSearch] = useState('')
  const generation = useRef(0), inFlight = useRef(false), heading = useRef<HTMLHeadingElement>(null)
  const refresh = useCallback(async (manual = false) => {
    if (inFlight.current) return
    inFlight.current = true
    const current = ++generation.current
    if (manual) { setRefreshing(true); setMessage('') }
    try {
      const { user } = await studentApi.session()
      if (current !== generation.current) return
      setUser(user); setError('')
      if (!user) { setMembers([]); return }
      try {
        const { members } = await studentApi.classmates()
        if (current !== generation.current) return
        setMembers(members); setDirectoryError('')
        if (manual) setMessage('Tu inscripción y el directorio están actualizados.')
      } catch (cause) {
        if (current !== generation.current) return
        if (cause instanceof ApiError && cause.status === 401) { setUser(null); setMembers([]) }
        else setDirectoryError('No pudimos actualizar el directorio. Comprueba tu conexión y vuelve a intentarlo.')
      }
    } catch (cause) {
      if (current !== generation.current) return
      if (cause instanceof ApiError && cause.status === 401) { setUser(null); setMembers([]) }
      else setError('No pudimos actualizar la información. Comprueba tu conexión y vuelve a intentarlo.')
    } finally {
      if (current === generation.current) { inFlight.current = false; setChecking(false); setRefreshing(false) }
    }
  }, [])
  useEffect(() => {
    const frame = requestAnimationFrame(() => { void refresh() })
    const sequence = generation
    const checkVisible = () => { if (document.visibilityState === 'visible') void refresh() }
    const interval = window.setInterval(checkVisible, 15_000)
    document.addEventListener('visibilitychange', checkVisible)
    return () => { sequence.current++; cancelAnimationFrame(frame); window.clearInterval(interval); document.removeEventListener('visibilitychange', checkVisible) }
  }, [refresh])
  const signedInId = user?.id
  useEffect(() => { document.title = 'Mi inscripción · CAI Community'; if (signedInId) heading.current?.focus() }, [signedInId])
  const logout = async () => {
    setBusy(true)
    try { await studentApi.logout(); generation.current++; setUser(null); setMembers([]) }
    catch { setError('No pudimos cerrar la sesión. Vuelve a intentarlo.') }
    finally { setBusy(false) }
  }
  if (!checking && !user && !error) return <Navigate to="/login" replace />
  const ownClass = members.find(member => member.id === user?.publicId)?.className ?? (isSchoolClass(user?.program) ? user.program : null)
  const classes: { id: Exclude<ClassFilter, 'all'>; label: string }[] = [...schoolClasses.map(id => ({ id, label: id })), ...(members.some(member => !member.className) ? [{ id: 'other' as const, label: 'Clase por confirmar' }] : [])]
  const count = (id: ClassFilter) => id === 'all' ? members.length : members.filter(member => id === 'other' ? !member.className : member.className === id).length
  const query = normalize(search)
  const results = members.filter(member => (filter === 'all' || (filter === 'other' ? !member.className : member.className === filter)) && normalize(member.displayName).includes(query))
  return <div className={s.page}>
    <a href="#enrollment-content" className={s.skip}>Saltar a mi inscripción</a>
    <header className={s.header}><div className={s.headerInner}>
      <Link to="/community" className={s.brand} aria-label="CAI Community, volver a la comunidad"><span>CAI</span><div>CAI Community<small>EL INGLÉS NOS CONECTA</small></div></Link>
      <div className={s.headerActions}><Link className={s.back} to="/community"><ArrowLeft size={17} aria-hidden="true"/>Volver a la comunidad</Link><ThemeSelector/>{user && <button type="button" className={s.logout} aria-label="Cerrar sesión" disabled={busy} onClick={() => { void logout() }}><LogOut size={17} aria-hidden="true"/><span>{busy ? 'Saliendo…' : 'Cerrar sesión'}</span></button>}</div>
    </div></header>
    <main className={s.main} id="enrollment-content" tabIndex={-1}>
      <section className={s.hero}><div><span className={s.eyebrow}><GraduationCap size={18} aria-hidden="true"/>TU CAMINO EMPIEZA AQUÍ</span><h1 ref={heading} tabIndex={-1}>Mi inscripción<span>Tu lugar en CAI.</span></h1><p>Tus datos de clase, tus compañeros y una comunidad para seguir aprendiendo juntos.</p></div><div className={s.heroArt}><EnrollmentArtwork/></div></section>
      {checking ? <div className={s.loading} role="status"><RefreshCw size={24} aria-hidden="true"/>Cargando tu inscripción…</div> : <>
        {error && <div className={s.error} role="alert"><p>{error}</p><button type="button" disabled={refreshing} onClick={() => { void refresh(true) }}>Volver a intentar</button></div>}
        {user && <>
          <div className={s.sectionHeading}><div><span className={s.eyebrow}>LO ESENCIAL, A MANO</span><h2>Hola, {user.displayName}.</h2></div><button type="button" className={s.refresh} disabled={refreshing || busy} onClick={() => { void refresh(true) }}><RefreshCw size={16} aria-hidden="true"/>{refreshing ? 'Actualizando…' : 'Actualizar datos'}</button></div>
          <div className={s.enrollmentGrid}>
            <section className={s.identity} aria-labelledby="enrollment-data-title"><div className={s.cardHeading}><span className={s.cardIcon}><GraduationCap size={24} aria-hidden="true"/></span><div><h3 id="enrollment-data-title">Tu inscripción</h3><p>Estos datos solo los ves tú.</p></div><span className={s.active}><CheckCircle2 size={15} aria-hidden="true"/>Activa</span></div><dl><div><dt>Nombre completo</dt><dd>{user.name}</dd></div><div><dt>Nombre en la comunidad</dt><dd>{user.displayName}</dd></div><div><dt>Folio de inscripción</dt><dd className={s.folio}>{user.id}</dd></div></dl><details className={s.corrections}><summary>¿Necesitas corregir algún dato?</summary><p>Solicita a coordinación de CAI la corrección de tu nombre o clase e indica tu folio <strong>{user.id}</strong>. Tu apodo y tus fotos se cambian desde Mi espacio, en «Editar mi perfil».</p></details></section>
            <section className={s.classCard} aria-labelledby="my-class-title"><span className={s.classIcon}><Languages size={28} aria-hidden="true"/></span><span className={s.eyebrow}>MI CLASE</span><h3 id="my-class-title">{ownClass ?? (user.program || 'Por confirmar')}</h3><p>{ownClass && !directoryError ? `${count(ownClass)} ${count(ownClass) === 1 ? 'integrante activo' : 'integrantes activos'} en esta clase, incluyéndote.` : ownClass ? 'Puedes encontrar a tus compañeros en el directorio.' : 'Coordinación puede ayudarte a confirmar tu clase.'}</p><div className={s.classFooter}><Users size={20} aria-hidden="true"/><span>Distintas clases.<strong>Una sola comunidad.</strong></span></div></section>
          </div>
          <section className={s.directory} aria-labelledby="classmates-title"><div className={s.sectionHeading}><div><span className={s.eyebrow}>CARAS CONOCIDAS, NUEVAS HISTORIAS</span><h2 id="classmates-title">Conoce a tus compañeros <Sparkles size={24} aria-hidden="true"/></h2><p>Encuéntralos por clase. Las publicaciones y los retos siguen siendo para todos.</p></div></div>
            <div className={s.directoryTools}><div className={s.filters} role="group" aria-label="Filtrar compañeros por clase">{[{ id: 'all' as const, label: 'Todos' }, ...classes].map(item => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}<span>{count(item.id)}</span>{item.id === ownClass && <small>Tu clase</small>}</button>)}</div><div className={s.search}><Search size={18} aria-hidden="true"/><input type="search" aria-label="Buscar compañero por nombre" placeholder="Buscar por nombre…" maxLength={100} value={search} onChange={event => setSearch(event.target.value)}/>{search && <button type="button" aria-label="Borrar búsqueda" onClick={() => setSearch('')}><X size={16}/></button>}</div></div>
            {directoryError ? <div role="alert" className={s.error}><p>{directoryError}</p><button type="button" disabled={refreshing} onClick={() => { void refresh(true) }}>Reintentar directorio</button></div> : <><p className={s.resultCount} role="status">{results.length} {results.length === 1 ? 'integrante' : 'integrantes'}{query ? ` para «${search}»` : filter === 'all' ? ' en el directorio' : ` · ${filter === 'other' ? 'Clase por confirmar' : filter}`}</p>
              {results.length ? classes.filter(item => filter === 'all' || item.id === filter).map(item => { const grouped = results.filter(member => item.id === 'other' ? !member.className : member.className === item.id); return grouped.length > 0 && <section key={item.id} className={s.classGroup} aria-label={`Compañeros · ${item.label}`}><h3><BookOpen size={18} aria-hidden="true"/>{item.label}<span>{grouped.length}</span></h3><ul>{grouped.map(member => <li key={member.id}><Link to={`/community?miembro=${encodeURIComponent(member.id)}`} className={s.member}><span className={s.avatar} style={{ backgroundColor: member.avatarColor }}>{member.avatarPath ? <img src={member.avatarPath} alt="" loading="lazy"/> : <span aria-hidden="true">{initials(member.displayName)}</span>}</span><span className={s.memberName}><strong>{member.displayName}{member.id === user.publicId && <small><Check size={11} aria-hidden="true"/>Tú</small>}</strong><span>{member.id === user.publicId ? 'Ver mi espacio' : 'Ver su espacio'}</span></span><ChevronRight size={17} aria-hidden="true"/></Link></li>)}</ul></section> }) : <div className={s.empty}><Search size={30} aria-hidden="true"/><h3>{query ? 'No encontramos ese nombre.' : 'Todavía no hay integrantes en esta clase.'}</h3><p>{query ? 'Prueba con otro nombre o consulta todas las clases.' : 'Aparecerán aquí cuando CAI apruebe su inscripción.'}</p>{(query || filter !== 'all') && <button type="button" onClick={() => { setSearch(''); setFilter('all') }}>Ver a todos los compañeros <ArrowUpRight size={16} aria-hidden="true"/></button>}</div>}</>}
            <p className={s.privacy}><LockKeyhole size={14} aria-hidden="true"/>El directorio muestra el nombre elegido, la foto y la clase. Los datos de inscripción de tus compañeros son privados.</p>
          </section>
          <aside className={s.communityLink}><span className={s.cardIcon}><Users size={23} aria-hidden="true"/></span><div><h2>El siguiente encuentro está en la comunidad.</h2><p>Comparte lo que descubres y sigue las historias de tus compañeros.</p></div><Link to="/community">Ir a la comunidad <ArrowUpRight size={18} aria-hidden="true"/></Link></aside>
        </>}
      </>}
      <p className={s.feedback} role="status">{message}</p>
    </main>
    <footer className={s.footer}>CAI Community · Aprendemos. Compartimos. Crecemos.</footer>
  </div>
}
