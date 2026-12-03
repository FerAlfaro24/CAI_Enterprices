import { reviewQueueCounts } from '../features/admin/reviewQueues'
import { ThemeSelector } from '../components/ThemeSelector'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAdminConnection } from '../features/admin/useAdminConnection'
import { LoginPage } from '../pages/LoginPage'
import { AccessFrame } from '../features/login/AccessFrame'
import accessStyles from '../features/login/login.module.css'
import { LocalInvitationDialog } from '../features/local-access/LocalInvitationDialog'
import emblem from '../assets/cai/logo-cai-emblema.svg'
import s from '../features/admin/admin.module.css'
import { Icon, type IconName } from '../features/admin/components/ui'
import { countByStatus, postStatuses, requestStatuses, type AdminContext } from '../features/admin/state'
import { cx } from '../features/landing/utils'

type Section = { to: string; label: string; icon: IconName; countKey?: 'requests' | 'posts' | 'badges' }

const sections: Section[] = [
  { to:'/admin',label:'Inicio',icon:'home' },
  { to:'/admin/revisiones',label:'Revisiones',icon:'inbox',countKey:'requests' },
  { to:'/admin/alumnos',label:'Alumnos',icon:'users' },
  { to:'/admin/contenido',label:'Contenido de CAI',icon:'image' },
  { to:'/admin/aprendizaje',label:'Retos e insignias',icon:'trend' },
  { to:'/admin/comunidad',label:'Moderación',icon:'shield' },
  { to:'/admin/mensajes',label:'Consultas',icon:'chat' },
  { to:'/admin/configuracion',label:'Ajustes',icon:'settings' },
]

const titles: Record<string, string> = Object.fromEntries(
  sections.map((section) => [section.to, section.label]),
)

export function AdminLayout() {
  const connection = useAdminConnection()
  const { state, dismissNotice } = connection
  const [message, setMessage] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const sidebar=useRef<HTMLElement>(null)
  const createMenu=useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()
  const [previousPath,setPreviousPath]=useState(pathname)
  if(previousPath!==pathname){setPreviousPath(pathname);dismissNotice();setMessage('')}
  const queues=reviewQueueCounts(connection.posts,connection.learningPending)
  const pending = {
    badges:connection.badgeCounts.pending,
    requests: countByStatus(state.requests, requestStatuses).pendiente+queues.publications+queues.achievements,
    posts: countByStatus(state.posts, postStatuses).pendiente,
  }
  const pageTitle = titles[pathname.replace(/\/$/, '')] ?? (pathname==='/admin/crear-publicacion'?'Crear contenido':'Administración')

  const announce = useCallback((text: string) => setMessage(text), [])
  const context = useMemo<AdminContext>(() => ({ state, dispatch: (action) => { void connection.mutate(action) }, announce, connection }), [state, announce, connection])

  useEffect(() => { document.title = `${pageTitle} · Administración · CAI` }, [pageTitle])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  useEffect(()=>{
    const outside=(event:PointerEvent)=>{const menu=createMenu.current;if(menu?.open&&!menu.contains(event.target as Node))menu.open=false}
    const escape=(event:KeyboardEvent)=>{const menu=createMenu.current;if(event.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary')?.focus()}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[])

  useEffect(()=>{
    const query=matchMedia('(min-width:1024px)')
    const desktop=()=>{if(query.matches)setMenuOpen(false)}
    query.addEventListener('change',desktop)
    return()=>query.removeEventListener('change',desktop)
  },[])
  useEffect(()=>{
    if(!menuOpen)return
    const panel=sidebar.current,previous=document.activeElement,overflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    const focus=()=>panel?.querySelector<HTMLButtonElement>('[aria-label="Cerrar menú del panel"]')?.focus()
    const focusFrame=requestAnimationFrame(focus)
    const afterTransition=(event:TransitionEvent)=>{if(event.target===panel&&event.propertyName==='transform'){focus();panel?.removeEventListener('transitionend',afterTransition)}}
    panel?.addEventListener('transitionend',afterTransition)
    const onKey=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.preventDefault();setMenuOpen(false)}
      if(event.key==='Tab'&&panel){const controls=[...panel.querySelectorAll<HTMLElement>('a,button')].filter(node=>node.getClientRects().length&&!node.hasAttribute('disabled'));const first=controls[0],last=controls.at(-1);if(!panel.contains(document.activeElement)){event.preventDefault();(event.shiftKey?last:first)?.focus()}else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}
    }
    window.addEventListener('keydown',onKey)
    return()=>{cancelAnimationFrame(focusFrame);panel?.removeEventListener('transitionend',afterTransition);document.body.style.overflow=overflow;window.removeEventListener('keydown',onKey);if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true})}
  },[menuOpen])

  if (connection.checking) return <main className={s.admin}><p role="status" className={s.content}>Comprobando acceso…</p></main>
  if (connection.sessionError) return <AccessFrame><h1>No pudimos comprobar tu acceso</h1><p role="alert">{connection.sessionError}</p><button type="button" className={accessStyles.primary} onClick={()=>window.location.reload()}>Volver a intentar</button></AccessFrame>
  if (!connection.user) return <LoginPage admin onAdminLogin={connection.onLogin} message={connection.accessMessage} />
  return (
    <div className={s.admin}>
      <a className={s['skip-link']} href="#admin-content">Saltar al contenido</a>
      <div className={s.shell}>
        <aside ref={sidebar} role={menuOpen?'dialog':undefined} aria-modal={menuOpen||undefined} id="admin-sidebar" className={cx(s.sidebar, menuOpen && s['sidebar--open'])} aria-label="Menú del panel">
          <Link to="/admin" className={s.brand} onClick={() => setMenuOpen(false)}>
            <img src={emblem} alt="" />
            <span><strong>CAI</strong><span>Coordinación</span></span>
          </Link>

          <button type="button" className={s['sidebar-close']} aria-label="Cerrar menú del panel" onClick={()=>setMenuOpen(false)}><span aria-hidden="true">✕</span></button>
          <nav aria-label="Secciones de administración">
            <p className={s['nav-label']}>Tu comunidad</p>
            <ul className={s['nav-list']}>
              {sections.map(({ to, label, icon, countKey }) => (
                <li key={label}>
                  <NavLink
                    to={to}
                    end
                    className={({ isActive }) => cx(s['nav-item'], (isActive||(to==='/admin/contenido'&&pathname==='/admin/crear-publicacion')) && s['nav-item--active'])}
                    onClick={() => setMenuOpen(false)}
                  >
                    <Icon name={icon} />{label}
                    {countKey && pending[countKey] > 0 && (
                      <span className={s['nav-count']}>{pending[countKey]}<span className={s['sr-only']}> pendientes</span></span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className={s['sidebar-footer']}>
            <nav aria-label="Otras áreas de CAI">
              <p className={s['nav-label']}>Otros espacios</p>
              <div className={s.areas}>
                <Link to="/"><Icon name="globe" size={18} />Sitio institucional</Link>
                <Link to="/admin/comunidad"><Icon name="eye" size={18} />Vista de moderación</Link>

              </div>
            </nav>
            <div className={s['user-card']}>
              <span className={s.avatar} aria-hidden="true">CO</span>
              <div><strong>{connection.user.name}</strong><span>Coordinación</span></div>
            </div>
          </div>
        </aside>

        {menuOpen && (
          <button type="button" className={cx(s.backdrop, s['backdrop--open'])} aria-label="Cerrar menú" onClick={() => setMenuOpen(false)} />
        )}

        <div className={s.main} inert={menuOpen}>
          {import.meta.env.DEV&&<aside className={s['local-notice']}>Entorno local · Los cambios se guardan en la instalación que tienes abierta.</aside>}
          <header className={s.topbar}>
            <button
              type="button"
              className={cx(s['icon-btn'], s['menu-button'])}
              aria-expanded={menuOpen}
              aria-controls="admin-sidebar"
              aria-label="Abrir menú"
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" />
            </button>
            <p className={s['topbar-title']}>Administración / <strong>{pageTitle}</strong></p>
            <div className={s['topbar-end']}><ThemeSelector/><details ref={createMenu} className={s.createMenu}><summary><Icon name="file" size={16}/>Crear</summary><div><Link to="/admin/crear-publicacion?tipo=aviso" onClick={event=>event.currentTarget.closest('details')?.removeAttribute('open')}>Aviso de CAI<span>Carrusel de Inicio</span></Link><Link to="/admin/crear-publicacion" onClick={event=>event.currentTarget.closest('details')?.removeAttribute('open')}>Publicación<span>Una historia para todos</span></Link><Link to="/admin/crear-publicacion?tipo=album" onClick={event=>event.currentTarget.closest('details')?.removeAttribute('open')}>Álbum de fotos<span>Galería · Inicio opcional</span></Link></div></details>
              <button type="button" className={`${s.btn} ${s['btn--ghost']}`} disabled={connection.busy} onClick={()=>{void connection.logout()}} aria-label="Cerrar sesión"><Icon name="lock" size={16}/><span className={s.logoutLabel}>Salir</span></button>
              <span className={cx(s.avatar, s['avatar--sm'])} aria-hidden="true">CO</span>
            </div>
          </header>
          <main id="admin-content" tabIndex={-1} className={s.content}>
            {connection.notice && <p role="status" className={`${s.alert} ${s['alert--ok']}`}>{connection.notice}<button type="button" className={s['card-link']} onClick={dismissNotice} aria-label="Ocultar confirmación">Cerrar</button></p>}
            {connection.error && <p role="alert" className={s.alert}>{connection.error} <button type="button" className={s.btn} onClick={()=>{void connection.refresh()}}>Volver a cargar</button></p>}
            {!connection.loaded ? <p role="status">Cargando los datos…</p> : <Outlet context={context} />}
          </main>
        </div>
      </div>
      <p className={s['sr-only']} role="status" aria-live="polite">{message}</p>
      {connection.invitation && <LocalInvitationDialog invitation={connection.invitation} name={connection.invitation.name} onClose={()=>connection.setInvitation(null)} />}
    </div>
  )
}
