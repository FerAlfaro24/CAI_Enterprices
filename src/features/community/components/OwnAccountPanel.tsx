import { Link } from 'react-router'
import type { CommunityConnection } from '../connection'
import { useCommunityDialog } from '../useCommunityDialog'
import { GoogleAccountLink } from '../../local-access/GoogleAccountLink'
import { Avatar, CommunityIcon } from './ui'
import c from '../community.module.css'
import s from './account-popovers.module.css'

export function OwnAccountPanel({connection,onClose}:{connection:CommunityConnection;onClose:()=>void}){
 const dialog=useCommunityDialog()
 return <dialog ref={dialog} className={`${c.profileDialog} ${s.settingsDialog}`} aria-labelledby="own-account-title" onClick={event=>{if(event.target===event.currentTarget&&!connection.busy){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)onClose()}}} onCancel={event=>{event.preventDefault();if(!connection.busy)onClose()}}>
  <div className={c.dialogHeading}><div><span className={c.eyebrow}>SOLO TÚ PUEDES VER ESTOS DATOS</span><h2 id="own-account-title">Datos de mi cuenta</h2></div><button type="button" className={c.iconButton} aria-label="Cerrar datos de cuenta" disabled={connection.busy} onClick={onClose}><CommunityIcon name="close"/></button></div>
  <div className={c.profileBody}><div className={c.profileIdentity}><Avatar member={connection.resolveMember(connection.user.publicId)}/><div><strong>{connection.user.displayName}</strong><p>Tu identidad y tus opciones de acceso.</p></div></div>
   <dl className={s.accountDetails}><div><dt>Nombre de inscripción</dt><dd>{connection.user.name}</dd></div><div><dt>Nombre visible en la comunidad</dt><dd>{connection.user.displayName}</dd></div></dl>
   <p className={s.accountHint}>Puedes cambiar tu foto, portada y apodo desde Mi espacio. Tu nombre de inscripción se conserva en tu cuenta.</p>
   <Link className={s.enrollmentLink} to="/mi-inscripcion" onClick={onClose}>Consultar mi inscripción <CommunityIcon name="arrow" size={17}/></Link>
   <GoogleAccountLink onAccessLost={connection.handleFailure}/>
   {connection.error&&<p className={s.error} role="alert">{connection.error}</p>}
  </div>
 </dialog>
}
