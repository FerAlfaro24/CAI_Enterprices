import type {CommunityConnection} from '../connection'
import {useCommunityDialog} from '../useCommunityDialog'
import {OwnProfileForm} from './OwnProfileForm'
import {CommunityIcon} from './ui'
import c from '../community.module.css'
import s from './account-popovers.module.css'

/** La edición se abre únicamente desde Mi espacio; el menú de cuenta no duplica este formulario. */
export function ProfileEditorDialog({connection,onClose}:{connection:CommunityConnection;onClose:()=>void}){
 const dialog=useCommunityDialog()
 return <dialog ref={dialog} className={`${c.profileDialog} ${s.settingsDialog}`} aria-labelledby="profile-editor-title" onClick={event=>{if(event.target===event.currentTarget&&!connection.busy){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)onClose()}}} onCancel={event=>{event.preventDefault();if(!connection.busy)onClose()}}><div className={c.dialogHeading}><div><span className={c.eyebrow}>HAZLO TUYO</span><h2 id="profile-editor-title">Editar mi perfil</h2></div><button type="button" className={c.iconButton} disabled={connection.busy} aria-label="Cerrar edición de perfil" onClick={onClose}><CommunityIcon name="close"/></button></div><div className={c.profileBody}><OwnProfileForm connection={connection} initiallyEditing/></div></dialog>
}
