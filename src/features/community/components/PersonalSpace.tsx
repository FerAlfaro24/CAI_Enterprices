import {LearningCollection} from '../achievements/LearningStudio'
import {NextAdventure} from '../achievements/LearningDiscovery'
import { useCommunity } from '../context'
import { useState } from 'react'
import type { SocialProfile } from '../../../../server/contracts'
import { publicMember } from '../connection'
import { useCommunityDialogs } from '../dialogContext'
import { PracticeHistory } from '../challenges/PracticeHistory'
import { HomeActivityStrip } from '../home/HomeActivityStrip'
import { MySubmissions } from './ModerationPanel'
import { SocialProfileContent } from './SocialProfileContent'
import { Avatar } from './ui'
import { constellationProgress } from '../achievements/constellations'
import s from './personalSpace.module.css'

export function PersonalSpace() {
  const { state, connection } = useCommunity(), { setProfileId } = useCommunityDialogs()
  const [loaded, setLoaded] = useState<SocialProfile | null>(null)
  if (!connection) return <section className={s.space}><h1 id="community-title">Mi espacio</h1><p>Tu colección personal está disponible al entrar con una cuenta aprobada.</p></section>
  const memberId = state.spaceMemberId ?? connection.user.publicId
  const own = memberId === connection.user.publicId, data = loaded?.member.id === memberId ? loaded : null
  const member = data && !own ? publicMember(data.member) : connection.resolveMember(memberId)
  const rank = own ? constellationProgress(connection.badges.grants).rank : data ? constellationProgress(data.badges.map(grant => ({ ...grant, status: 'active' }))).rank : null
  return <div className={s.space}>
    <header className={s.cover}>
      {member.coverPath && <img className={s.coverImage} src={member.coverPath} alt="Portada del espacio" />}
      <div className={s.coverStars} aria-hidden="true">✦ · ✧</div>
      <span className={s.eyebrow}>{own ? 'ESTA ES TU HISTORIA' : 'HISTORIAS QUE NOS CONECTAN'}</span>
      <div className={s.identity}><Avatar member={member} /><div><h1 id="community-title" tabIndex={-1}>{own ? 'Mi espacio' : member.alias}</h1><p>{own ? `${member.alias} · Lo que aprendes, creas y compartes.` : 'Cada publicación es un pequeño paso de su historia.'}</p></div></div>
      {rank && <p className={s.rank}>✦ Rango {rank}</p>}
      {own && <button type="button" onClick={() => setProfileId(memberId)}>Mi perfil y cuenta ↗</button>}
    </header>
    <div className={s.collection}><SocialProfileContent key={memberId} memberId={memberId} connection={connection} onClose={() => {}} onProfileLoaded={setLoaded} /></div>
    {own && <><LearningCollection connection={connection}/><NextAdventure connection={connection}/><HomeActivityStrip /><details className={s.submissions}><summary>Mis publicaciones y envíos</summary><MySubmissions /></details><details className={s.submissions}><summary>Mis respuestas anteriores</summary><PracticeHistory connection={connection} /></details></>}

  </div>
}
