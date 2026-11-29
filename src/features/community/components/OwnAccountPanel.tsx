import { Link } from 'react-router'
import type { CommunityConnection } from '../connection'
import { useCommunity } from '../context'
import { useCommunityDialog } from '../useCommunityDialog'
import { GoogleAccountLink } from '../../local-access/GoogleAccountLink'
import { OwnProfileForm } from './OwnProfileForm'
import { Avatar, CommunityIcon } from './ui'
import { constellationProgress } from '../achievements/constellations'
import c from '../community.module.css'
import s from './personalSpace.module.css'

export function OwnAccountPanel({ connection, onClose, onOpenNotifications }: {
  connection: CommunityConnection; onClose: () => void; onOpenNotifications?: () => void
}) {
  const dialog = useCommunityDialog(), { dispatch } = useCommunity()
  return <dialog ref={dialog} className={`${c.profileDialog} ${s.accountPanel}`} aria-labelledby="own-account-title" onCancel={event => { event.preventDefault(); if (!connection.busy) onClose() }}>
    <div className={c.dialogHeading}><div><span className={c.eyebrow}>TU CUENTA CAI</span><h2 id="own-account-title">Mi perfil</h2></div><button type="button" className={c.iconButton} aria-label="Cerrar perfil" disabled={connection.busy} onClick={onClose}><CommunityIcon name="close" /></button></div>
    <div className={c.profileBody}>
      <div className={c.profileIdentity}><Avatar member={connection.resolveMember(connection.user.publicId)} /><div><strong>{connection.user.displayName}</strong><p className={s.accountIntro}>Tu nombre visible y las opciones de tu cuenta.</p></div></div>
      <p className={s.accountIntro}>✦ Rango {constellationProgress(connection.badges.grants).rank}</p>
      <p className={s.accountIntro}>Nombre de inscripción: <strong>{connection.user.name}</strong></p>
      <OwnProfileForm connection={connection} />
      <div className={s.accountMenu}>
        <button type="button" onClick={() => { dispatch({ type: 'section', section: 'space' }); onClose() }}>Ver Mi espacio <span aria-hidden="true">↗</span></button>
        {onOpenNotifications && <button type="button" onClick={onOpenNotifications}>Mis notificaciones <span>{connection.notices.filter(item => !item.read).length}</span></button>}
        <Link to="/mi-inscripcion" onClick={onClose}>Mi inscripción <span aria-hidden="true">↗</span></Link>
        <button type="button" disabled={connection.busy} onClick={() => { void connection.refresh() }}>Actualizar comunidad <CommunityIcon name="reset" size={17} /></button>
        <button type="button" className={s.logout} disabled={connection.busy} onClick={() => { void connection.logout() }}>Cerrar sesión <CommunityIcon name="arrow" size={17} /></button>
      </div>
      <GoogleAccountLink onAccessLost={connection.handleFailure} />
      {connection.error && <p role="alert">{connection.error}</p>}
    </div>
  </dialog>
}
