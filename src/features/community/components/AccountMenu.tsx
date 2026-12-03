import {useState} from 'react'
import {Link} from 'react-router'
import {ArrowUpRight,ChevronRight,GraduationCap,LogOut,RefreshCw,Settings,Star,X} from 'lucide-react'
import type {CommunityConnection} from '../connection'
import {useCommunity} from '../context'
import {constellationProgress} from '../achievements/constellations'
import {Avatar} from './ui'
import {AnchoredPanel,type PanelAnchor} from './AnchoredPanel'
import s from './account-popovers.module.css'

export function AccountMenu({connection,anchor,otherAnchor,onClose,onAccount}:{connection:CommunityConnection;anchor:PanelAnchor;otherAnchor:PanelAnchor;onClose:()=>void;onAccount:()=>void}){
 const {dispatch}=useCommunity(),[refreshing,setRefreshing]=useState(false),progress=constellationProgress(connection.badges.grants),level=progress.completed+1,busy=connection.busy||refreshing
 return <AnchoredPanel anchor={anchor} otherAnchor={otherAnchor} id="community-account-menu" labelledBy="community-account-menu-title" onClose={onClose}>
  <div className={s.menuHeading}><span id="community-account-menu-title">Mi cuenta</span><button type="button" aria-label="Cerrar menú de cuenta" onClick={onClose}><X size={18}/></button></div>
  <div className={s.memberCard}><div className={s.memberIdentity}><Avatar member={connection.resolveMember(connection.user.publicId)}/><div><strong>{connection.user.displayName}</strong><span>✦ {progress.rank}</span><div className={s.stars} aria-label={`Rango ${level} de 5`}>{Array.from({length:5},(_,i)=><Star key={i} size={15} fill={i<level?'currentColor':'none'} aria-hidden="true"/>)}</div></div></div><button type="button" onClick={()=>{onClose();dispatch({type:'section',section:'space'})}}>Ir a Mi espacio <ArrowUpRight size={16} aria-hidden="true"/></button></div>
  <nav className={s.menuActions} aria-label="Opciones de mi cuenta">
   <Link to="/mi-inscripcion" onClick={onClose}><GraduationCap size={20} aria-hidden="true"/><span><strong>Mi inscripción</strong><small>Consulta tus datos de clase</small></span><ChevronRight size={16} aria-hidden="true"/></Link>
   <button type="button" onClick={onAccount}><Settings size={20} aria-hidden="true"/><span><strong>Datos de mi cuenta</strong><small>Datos y opciones de acceso</small></span><ChevronRight size={16} aria-hidden="true"/></button>
   <button type="button" disabled={busy} onClick={async()=>{setRefreshing(true);try{await connection.refresh()}finally{setRefreshing(false)}}}><RefreshCw size={19} aria-hidden="true"/><span><strong>{refreshing?'Actualizando…':'Actualizar comunidad'}</strong><small>Sincronizar las novedades</small></span></button>
  </nav>
  <div className={s.menuFoot}><button type="button" className={s.logout} disabled={busy} onClick={()=>{void connection.logout()}}><LogOut size={18} aria-hidden="true"/>Cerrar sesión</button></div>
  {connection.error&&<p className={s.error} role="alert">{connection.error}</p>}
 </AnchoredPanel>
}
