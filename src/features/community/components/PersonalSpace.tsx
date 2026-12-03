import { useEffect, useState } from 'react'
import { ArrowUpRight, BookOpen, Flame, LockKeyhole, Pencil, Sparkles, Star } from 'lucide-react'
import type { SocialProfile } from '../../../../server/contracts'
import type { CommunityConnection } from '../connection'
import { publicMember } from '../connection'
import { LearningCollection } from '../achievements/LearningStudio'
import { NextAdventure } from '../achievements/LearningDiscovery'
import { BadgeArtwork } from '../achievements/BadgeArtwork'
import { constellationProgress } from '../achievements/constellations'
import { useCommunity } from '../context'
import { useCommunityDialogs } from '../dialogContext'
import { PracticeHistory } from '../challenges/PracticeHistory'
import { MySubmissions } from './ModerationPanel'
import { SocialProfileContent } from './SocialProfileContent'
import { CollectionShelves } from './CollectionShelves'
import { Avatar } from './ui'
import { ProfileCover } from './ProfileCover'
import sky from '../../../assets/community/celestial-sky-v2.webp'
import s from './personalSpace.module.css'

export function PersonalSpace() {
  const { state, connection } = useCommunity()
  if (!connection) return <section className={s.space}><h1 id="community-title">Mi espacio</h1><p>Tu colección personal está disponible al entrar con una cuenta aprobada.</p></section>
  return <ConnectedSpace key={`${state.spaceMemberId ?? connection.user.publicId}-${state.focusRequest}`} memberId={state.spaceMemberId ?? connection.user.publicId} connection={connection} />
}

function ConnectedSpace({memberId, connection}:{memberId:string; connection:CommunityConnection}) {
  const { dispatch, state } = useCommunity(), { setProfileId, setDetail } = useCommunityDialogs()
  const [data,setData]=useState<SocialProfile|null>(null), [tab,setTab]=useState<'summary'|'collection'|'posts'>(state.spaceView??'summary')
  const own=memberId===connection.user.publicId
  const member=data&&!own?publicMember(data.member):connection.resolveMember(memberId)
  const grants=own?connection.badges.grants.filter(grant=>grant.status==='active'):(data?.badges??[]).map(grant=>({...grant,status:'active'}))
  const progress=constellationProgress(grants), level=progress.completed+1
  useEffect(()=>{if(!state.spaceReview)return;const frame=requestAnimationFrame(()=>{document.getElementById('my-space-submissions')?.focus();document.getElementById('my-space-submissions')?.scrollIntoView({block:'start'})});return()=>cancelAnimationFrame(frame)},[state.spaceReview])
  const openBadges=()=>dispatch({type:'section',section:'achievements',achievementTab:'badges'})
  const publicWorks=(data?.posts??[]).flatMap(post=>post.learningCard?[{id:post.id,category:post.learningCard.category,title:post.learningCard.title,cover:post.photos?.[0]?.imagePath,onOpen:()=>setDetail({postId:post.id,comments:false})}]:[])
  return <div className={s.space}>
    <header className={s.cover}>
      <div className={s.coverScene}><ProfileCover src={member.coverPath||sky} alias={member.alias}/><span className={s.coverLabel}><Sparkles size={15} aria-hidden="true"/>{own?'MI DIARIO DE DESCUBRIMIENTOS':'UN RECORRIDO PARA COMPARTIR'}</span></div>
      <div className={s.identity}><Avatar member={member}/><div className={s.identityCopy}><h1 id="community-title" tabIndex={-1}>{member.alias}</h1><p>{own?'Lo que lees, escuchas, descubres y compartes.':'Sus descubrimientos y las historias que comparte en CAI.'}</p><span className={s.identityRank}><Star size={15} fill="currentColor" aria-hidden="true"/>{progress.rank}<span className={s.headerStars} aria-label={`Rango ${level} de 5`}>{Array.from({length:5},(_,i)=><Star key={i} size={13} fill={i<level?'currentColor':'none'} aria-hidden="true"/>)}</span></span></div>{own?<button className={s.editProfile} type="button" onClick={()=>setProfileId(memberId)}><Pencil size={16} aria-hidden="true"/>Editar mi perfil</button>:<button className={s.editProfile} type="button" onClick={()=>dispatch({type:'section',section:'space'})}>Volver a Mi espacio</button>}</div>
    </header>
    {own&&<section className={s.milestones} aria-label="Mi recorrido privado"><div><BookOpen aria-hidden="true"/><strong>{connection.achievements.items.length}{connection.achievements.nextCursor?'+':''}</strong><span>descubrimientos en tu colección</span></div><div><Sparkles aria-hidden="true"/><strong>{grants.length}</strong><span>insignias conseguidas</span></div><div><Flame aria-hidden="true"/><strong>{connection.challenges.progress.currentStreak}</strong><span>días de racha · solo tú</span></div></section>}
    <nav className={s.spaceTabs} aria-label="Explorar este espacio">{([['summary','Resumen'],['collection','Colección'],['posts','Publicaciones']] as const).map(([key,label])=><button type="button" key={key} aria-current={tab===key?'page':undefined} onClick={()=>setTab(key)}>{label}</button>)}</nav>
    <div className={tab==='summary'?s.spaceGrid:undefined}>
      <div className={s.spaceMain}>
        {tab!=='posts'&&<><div className={s.sectionHeading}><div><span className={s.eyebrow}>{own?'UN POCO MÁS DE TI':'SUS DESCUBRIMIENTOS'}</span><h2>{tab==='summary'?'Una colección muy personal.':'Cada descubrimiento cuenta.'}</h2><p>{own?'Toca una obra para leer tu experiencia. Tú decides qué compartir.':'Aquí solo aparecen sus logros publicados y aprobados.'}</p></div>{tab==='summary'&&<button type="button" onClick={()=>setTab('collection')}>Ver colección <ArrowUpRight size={17} aria-hidden="true"/></button>}</div>
        {own?<LearningCollection presentation="shelves" preview={tab==='summary'} connection={connection}/>:data?<><CollectionShelves items={publicWorks} own={false} preview={tab==='summary'}/>{data.nextCursor&&<p className={s.privacyNote}>Esta selección reúne sus publicaciones cargadas. Puedes cargar las anteriores al final de la colección.</p>}</>:<p role="status">Cargando sus descubrimientos…</p>}</>}
        <section className={s.publications} hidden={tab==='collection'} aria-label="Publicaciones de este espacio"><div className={s.sectionHeading}><div><span className={s.eyebrow}>HISTORIAS QUE SE COMPARTEN</span><h2>{tab==='summary'?(own?'Tus últimas páginas.':'Sus últimas páginas.'):'Publicaciones'}</h2><p>Lo que {own?'compartes':'comparte'} con la comunidad.</p></div>{tab==='summary'&&<button type="button" onClick={()=>setTab('posts')}>Ver todas <ArrowUpRight size={17} aria-hidden="true"/></button>}</div></section>
        <div className={s.sharedPosts}><SocialProfileContent memberId={memberId} connection={connection} onClose={()=>{}} onProfileLoaded={setData} view="posts" hidePosts={tab==='collection'} preview={tab==='summary'||(own&&tab==='collection')}/></div>
        {own&&tab==='posts'&&<details id="my-space-submissions" tabIndex={-1} open={state.spaceReview||undefined} className={s.submissions}><summary>Mis envíos y su revisión</summary><MySubmissions/></details>}
      </div>
      {tab==='summary'&&<aside className={s.spaceAside} aria-label="Rango y aventuras"><section className={s.rankCard}><span className={s.eyebrow}>CADA PASO TE HACE BRILLAR</span><div className={s.rankTitle}><span className={s.rankMedal} aria-hidden="true"><Star size={38} fill="currentColor"/></span><div><small>{own?'Mi rango':'Su rango'}</small><h2>{progress.rank}</h2></div></div><div className={s.rankStars} aria-label={`Rango ${level} de 5`}>{Array.from({length:5},(_,i)=><Star key={i} size={23} fill={i<level?'currentColor':'none'} aria-hidden="true" data-active={i<level}/>)}</div><p>{grants.length} {grants.length===1?'insignia conseguida':'insignias conseguidas'}</p><div className={s.miniBadges}>{grants.slice(0,4).map(grant=><span key={grant.id} title={grant.badge.title}><BadgeArtwork badgeId={grant.badge.id} symbol={grant.badge.symbol}/><small>{grant.badge.title}</small></span>)}</div>{own?<button type="button" onClick={openBadges}>Mi constelación e insignias <ArrowUpRight size={17} aria-hidden="true"/></button>:<details className={s.publicBadges}><summary>Ver sus insignias ({grants.length})</summary>{grants.map(grant=><p key={grant.id}>{grant.badge.symbol} {grant.badge.title}</p>)}{!grants.length&&<p>Sus primeras insignias aparecerán aquí.</p>}</details>}</section>
        {own&&<><NextAdventure compact connection={connection}/><p className={s.privacyNote}><LockKeyhole size={15} aria-hidden="true"/>Tus borradores, pendientes y respuestas son privados. Tus compañeros solo ven lo que compartes.</p><details className={s.submissions}><summary>Mi práctica anterior</summary><PracticeHistory connection={connection}/></details></>}
      </aside>}
    </div>
  </div>
}
