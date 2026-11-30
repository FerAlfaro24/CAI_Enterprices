import {useState} from 'react'
import {Award,Check,ChevronDown,Sparkles,ArrowRight} from 'lucide-react'
import type {CommunityConnection} from '../connection'
import {useCommunity} from '../context'
import {BadgeArtwork} from './BadgeArtwork'
import {connectedGrants} from './connectedBadges'
import {formatPostDate} from '../model'
import type {BadgeGrant} from './types'
import s from './constellation.module.css'

/** Solo concesiones activas, incluidas las especiales de coordinación. */
export function CelestialBadgeCollection({connection,onShare}:{connection:CommunityConnection;onShare:(grant:BadgeGrant)=>void}) {
  const {dispatch,state}=useCommunity(),[expanded,setExpanded]=useState(false)
  const grants=connectedGrants(connection),showing=expanded?grants:grants.slice(0,6)
  return <section id="my-badge-collection" tabIndex={-1} className={s.collection} aria-labelledby="my-badges-title">
    <header><div><Award size={30} aria-hidden="true"/><h2 id="my-badges-title">Mis insignias</h2></div><p>Las que ya forman parte de tu historia.</p><span>{grants.length} {grants.length===1?'conseguida':'conseguidas'}</span>{grants.length>6&&<button type="button" aria-expanded={expanded} aria-controls="earned-celestial-badges" onClick={()=>setExpanded(!expanded)}>{expanded?'Mostrar menos':`Ver todas (${grants.length})`} <ChevronDown size={16} aria-hidden="true"/></button>}</header>
    <div className={s.collectionGrid} id="earned-celestial-badges" role="region" aria-label="Mis insignias conseguidas">
      {showing.map(grant=>{
        const badge=connection.badges.grants.find(item=>item.id===grant.id)!.badge
        return <details key={grant.id} className={s.earnedBadge} data-badge-id={badge.id}>
          <summary><BadgeArtwork badgeId={badge.id} symbol={badge.symbol} className={s.earnedArt}/><strong>{badge.title}</strong><span><Check size={13} aria-hidden="true"/> Conseguida</span><small>Ver detalle <ChevronDown size={13} aria-hidden="true"/></small></summary>
          <div><p>{badge.description}</p>{grant.condition!==badge.description&&<p><b>Condición satisfecha:</b> {grant.condition}</p>}<small>{grant.source==='automatic'?'Por tu progreso':'Otorgada por CAI'} · {formatPostDate(grant.awardedAt!)}</small><button type="button" disabled={state.mode!=='student'} onClick={()=>onShare(grant)} aria-haspopup="dialog">Compartir insignia <ArrowRight size={15} aria-hidden="true"/></button></div>
        </details>
      })}
      {!grants.length?<div className={s.emptyCollection}><Sparkles size={36} aria-hidden="true"/><div><h3>Tu primera estrella empieza con un intento.</h3><p>Responde un reto para comenzar tu colección. No necesitas acertarlo.</p></div><button type="button" onClick={()=>dispatch({type:'section',section:'challenges'})}>Ir a Retos <ArrowRight size={16} aria-hidden="true"/></button></div>:grants.length<3&&<div className={s.collectionFlourish} aria-hidden="true"><Sparkles size={30}/><span>Tu colección crece contigo.</span><Sparkles size={19}/></div>}
    </div>
  </section>
}
