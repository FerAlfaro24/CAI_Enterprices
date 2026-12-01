import {useCallback,useImperativeHandle,useRef,useState,type Ref} from 'react'
import {Bell,X} from 'lucide-react'
import {useCommunity} from '../context'
import {AnchoredPanel,type PanelAnchor} from './AnchoredPanel'
import {StudentNotices} from './StudentNotices'
import s from './account-popovers.module.css'

export type NotificationsHandle={close:()=>Promise<boolean>}

export function NotificationsDialog({onClose,onAccount,anchor,otherAnchor,ref}:{onClose:()=>void;onAccount:()=>void;anchor:PanelAnchor;otherAnchor:PanelAnchor;ref?:Ref<NotificationsHandle>}){
 const {connection}=useCommunity(),root=useRef<HTMLDivElement>(null),viewed=useRef(new Set<number>()),closing=useRef(false),[saving,setSaving]=useState(false)
 const register=useCallback((ids:number[])=>{for(const id of ids)viewed.current.add(id)},[])
 const close=useCallback(async()=>{
  if(closing.current||connection?.busy)return false
  closing.current=true;setSaving(true)
  try{const ids=[...viewed.current];if(ids.length&&connection&&!await connection.archiveViewedNotices(ids))return false;onClose();return true}
  finally{closing.current=false;setSaving(false)}
 },[connection,onClose])
 useImperativeHandle(ref,()=>({close}),[close])
 const navigate=async(action:()=>void)=>{if(await close())action()}
 return <AnchoredPanel anchor={anchor} otherAnchor={otherAnchor} id="community-notifications-panel" labelledBy="community-notifications-title" onClose={close} wide>
  <header className={s.notificationsHeading}><div><span className={s.eyebrow}>TU MUNDO CAI</span><h2 id="community-notifications-title">Notificaciones <Bell size={20} aria-hidden="true"/></h2><p>Pequeñas novedades. Grandes motivos para volver.</p></div><button type="button" aria-label="Cerrar notificaciones" disabled={saving||connection?.busy} onClick={()=>{void close()}}><X size={20}/></button></header>
  <div ref={root} className={s.scrollport}><StudentNotices onViewed={register} root={root} onNavigate={navigate} onAccount={onAccount}/>{saving&&<p className={s.saving} role="status">Guardando las novedades que viste…</p>}</div>
 </AnchoredPanel>
}
