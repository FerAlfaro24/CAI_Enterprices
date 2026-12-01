import {useId,useRef,useState,type RefObject} from 'react'
import {useNavigate} from 'react-router'
import {ArrowUpRight,Bell,BookOpen,Check,Flag,Hand,LockKeyhole,Megaphone,MessageCircle,Sparkles,Trash2,X} from 'lucide-react'
import type {StudentNotice} from '../../../../server/contracts'
import {useCommunity} from '../context'
import {useCommunityDialog} from '../useCommunityDialog'
import {useViewedNotices} from './useViewedNotices'
import {noticePresentation} from './noticePresentation'
import s from './account-popovers.module.css'

function ClearHistoryConfirmation({count,busy,error,onCancel,onConfirm}:{count:number;busy:boolean;error:string;onCancel:()=>void;onConfirm:()=>void}){
 const dialog=useCommunityDialog(),id=useId()
 return <dialog ref={dialog} className={s.confirmDialog} aria-labelledby={id} onCancel={event=>{event.preventDefault();event.stopPropagation();if(!busy)onCancel()}}><span className={s.confirmArt} aria-hidden="true"><Trash2 size={29}/></span><h2 id={id}>¿Vaciar el historial?</h2><p>Se eliminarán {count} notificaciones que ya leíste. No podrás recuperarlas desde esta pantalla. Las notificaciones sin leer se conservarán.</p>{error&&<p role="alert" className={s.error}>{error}</p>}<div className={s.confirmActions}><button type="button" disabled={busy} onClick={onCancel}>Cancelar</button><button type="button" disabled={busy} onClick={onConfirm}>{busy?'Vaciando…':'Sí, vaciar historial'}</button></div></dialog>
}

function EmptyInbox({history}:{history:boolean}){return <div className={s.emptyInbox}><div className={s.emptyArt} aria-hidden="true"><Bell size={49} strokeWidth={1.4}/><span><Check size={19}/></span><Sparkles size={20}/></div><h3>{history?'Tu historial está despejado.':'¡Estás al día!'}</h3><p>{history?'Aquí aparecerán las novedades que ya viste.':'Por ahora no hay novedades. Sigue descubriendo, aprendiendo y compartiendo.'}</p><small>{history?'Las notificaciones sin leer siguen en su pestaña.':'Las nuevas notificaciones aparecerán aquí.'}</small></div>}

export function StudentNotices({onViewed,root,onNavigate,onAccount}:{onViewed:(ids:number[])=>void;root:RefObject<HTMLDivElement|null>;onNavigate:(action:()=>void)=>Promise<void>;onAccount:()=>void}){
 const {connection,dispatch}=useCommunity(),navigate=useNavigate(),list=useRef<HTMLUListElement>(null)
 const [filter,setFilter]=useState<'unread'|'history'>('unread'),[message,setMessage]=useState(''),[clearIds,setClearIds]=useState<number[]|null>(null)
 const signature=connection?.notices.filter(item=>!item.read&&!item.important).map(item=>item.id).join(',')??''
 useViewedNotices(list,root,signature,filter==='unread',onViewed)
 if(!connection)return null
 const unread=connection.notices.filter(item=>!item.read),history=connection.notices.filter(item=>item.read),important=unread.filter(item=>item.important),ordinary=unread.filter(item=>!item.important)
 const destination=(item:StudentNotice)=>{
  const {destination}=noticePresentation(item)
  if(destination==='home')return {label:'Ver avisos de CAI',run:()=>dispatch({type:'section',section:'home'})}
  if(destination==='badges')return {label:'Ver mis insignias',run:()=>dispatch({type:'section',section:'achievements',achievementTab:'badges'})}
  if(destination==='collection')return {label:'Consultar mis logros',run:()=>dispatch({type:'section',section:'space',spaceView:'collection'})}
  if(destination==='submissions')return {label:'Consultar mis envíos',run:()=>dispatch({type:'section',section:'space',spaceView:'posts',spaceReview:true})}
  if(destination==='enrollment')return {label:'Ver mi inscripción',run:()=>navigate('/mi-inscripcion')}
  if(destination==='account')return {label:'Ver mi cuenta',run:onAccount}
  if(destination==='welcome'){const member=connection.members.find(member=>member.id===item.kind.slice('community-welcome:'.length));if(member)return {label:'Conocer a '+member.alias,run:()=>dispatch({type:'openSpace',memberId:member.id})}}
  return null
 }
 const render=(item:StudentNotice)=>{
  const {category}=noticePresentation(item),action=destination(item),Icon={announcement:Megaphone,badge:Sparkles,learning:BookOpen,social:MessageCircle,welcome:Hand,account:LockKeyhole,information:Flag}[category]
  return <li key={item.id} className={s.noticeCard} data-notice-id={item.id} data-category={category} data-important={item.important} data-ordinary-unread={!item.read&&!item.important}>
   <span className={s.noticeIcon} aria-hidden="true"><Icon size={20}/></span><div className={s.noticeCopy}><strong>{item.subject}</strong><p>{item.message}</p><time dateTime={item.createdAt}>{new Intl.DateTimeFormat('es-MX',{dateStyle:'medium',timeStyle:'short'}).format(new Date(item.createdAt))}</time>
    {(action||(!item.read&&item.important))&&<div className={s.noticeActions}>{action&&<button type="button" disabled={connection.busy} onClick={()=>{void onNavigate(action.run)}}>{action.label}<ArrowUpRight size={14} aria-hidden="true"/></button>}{!item.read&&item.important&&<button type="button" className={s.confirmRead} disabled={connection.busy} onClick={async()=>{if(await connection.seen(item.id))setMessage('Notificación importante marcada como leída.')}}>Marcar leído<span className={s.srOnly}>: {item.subject}</span></button>}</div>}
   </div>{item.read?<button type="button" className={s.deleteNotice} aria-label={'Eliminar del historial: '+item.subject} title="Eliminar del historial" disabled={connection.busy} onClick={async()=>{if(await connection.dismissNotices([item.id]))setMessage('Notificación eliminada del historial.')}}><X size={16}/></button>:<span className={s.unreadDot} aria-label="Sin leer"/>}
  </li>
 }
 return <section aria-label="Mis avisos"><div data-notice-filters className={s.noticeFilters} role="group" aria-label="Filtrar mis notificaciones"><button type="button" aria-pressed={filter==='unread'} onClick={()=>setFilter('unread')}>Sin leer <span>{unread.length}</span></button><button type="button" aria-pressed={filter==='history'} onClick={()=>setFilter('history')}>Historial <span>{history.length}</span></button></div>
  {filter==='history'&&history.length>0&&<div className={s.historyTools}><span>{history.length} notificaciones vistas</span><button type="button" disabled={connection.busy} onClick={()=>setClearIds(history.map(item=>item.id))}><Trash2 size={14} aria-hidden="true"/>Vaciar historial</button></div>}
  <ul ref={list} className={s.noticeList}>{filter==='unread'?<>{important.length>0&&<li className={s.listHeading}>REQUIEREN TU CONFIRMACIÓN</li>}{important.map(render)}{ordinary.length>0&&<li className={s.listHeading}>TUS NOVEDADES</li>}{ordinary.map(render)}</>:history.map(render)}</ul>
  {(filter==='unread'?!unread.length:!history.length)&&<EmptyInbox history={filter==='history'}/>}
  {filter==='unread'&&ordinary.length>0&&<p className={s.readingHint}><Check size={14} aria-hidden="true"/>Al cerrar, solo pasarán al historial las novedades que hayas visto.</p>}
  {message&&<p className={s.feedback} role="status">{message}</p>}{connection.error&&!clearIds&&<p className={s.error} role="alert">{connection.error}</p>}
  {clearIds&&<ClearHistoryConfirmation count={clearIds.length} busy={connection.busy} error={connection.error} onCancel={()=>setClearIds(null)} onConfirm={async()=>{if(await connection.dismissNotices(clearIds)){setClearIds(null);setMessage('Se vació el historial seleccionado.')}}}/>}
 </section>
}
