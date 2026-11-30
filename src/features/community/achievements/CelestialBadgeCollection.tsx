import {useState} from 'react'
import {Award,Check,ChevronDown,LockKeyhole,ArrowRight} from 'lucide-react'
import type {CommunityConnection} from '../connection'
import {useCommunity} from '../context'
import {connectedGrants} from './connectedBadges'
import {constellations,constellationProgress} from './constellations'
import {BadgeMedallion} from './BadgeMedallion'
import {formatPostDate} from '../model'
import type {BadgeGrant} from './types'
import s from './constellation.module.css'

/** Catálogo real con estados propios. Mostrar una próxima insignia no cambia su regla. */
export function CelestialBadgeCollection({connection,onShare}:{connection:CommunityConnection;onShare:(grant:BadgeGrant)=>void}) {
  const {dispatch,state}=useCommunity(),[expanded,setExpanded]=useState(false)
  const grants=connectedGrants(connection),progress=constellationProgress(connection.badges.grants)
  const currentIds=new Set<string>(progress.current.badges)
  const entries=connection.badges.catalog.map(item=>{
    const record=connection.badges.grants.find(grant=>grant.badge.id===item.id)
    const grant=record?.status==='active'?grants.find(grant=>grant.id===record.id):undefined
    const revoked=record?.status==='revoked',institutional=item.availability==='institutional'
    const group=constellations.find(group=>group.badges.some(id=>id===item.id))
    const phase=grant?'earned':revoked?'revoked':institutional?'institutional':item.progress>0?'progress':currentIds.has(item.id)?'pending':'future'
    const badge=grant?record!.badge:item
    const label=grant?'Conseguida':revoked?'Retirada':institutional?'Por CAI':phase==='future'?'Por descubrir':`${Math.min(item.progress,item.target)}/${item.target} · ${phase==='progress'?'En camino':'Por conseguir'}`
    return {badge,grant,revoked,institutional,group,phase,label,progress:item.progress,target:item.target}
  })
  const earned=entries.filter(item=>item.grant),current=entries.filter(item=>!item.grant&&!item.revoked&&currentIds.has(item.badge.id))
  const future=entries.filter(item=>!item.grant&&!item.revoked&&!item.institutional&&!currentIds.has(item.badge.id))
  const ordered=[...earned,...current,...future,...entries.filter(item=>item.institutional&&!item.grant&&!item.revoked),...entries.filter(item=>item.revoked)]
  const preview=[...new Map([...earned.slice(0,2),...current.slice(0,3),...future.slice(0,1),...ordered].map(item=>[item.badge.id,item])).values()].slice(0,6)
  const showing=expanded?ordered:preview
  const continuePractice=(category:string)=>dispatch(category==='retos'?{type:'section',section:'challenges'}:category==='comunidad'?{type:'section',section:'home'}:{type:'achievementTab',tab:'mine'})
  return <section id="my-badge-collection" tabIndex={-1} className={s.collection} aria-labelledby="my-badges-title">
    <header><div><Award size={30} aria-hidden="true"/><h2 id="my-badges-title">Tu colección</h2></div><p>Conseguidas, en camino y nuevas por descubrir.</p><span>{grants.length} {grants.length===1?'conseguida':'conseguidas'}</span>{entries.length>6&&<button type="button" aria-expanded={expanded} aria-controls="earned-celestial-badges" onClick={()=>setExpanded(!expanded)}>{expanded?'Mostrar menos':`Ver colección completa (${entries.length})`} <ChevronDown size={16} aria-hidden="true"/></button>}</header>
    <div className={s.collectionGrid} id="earned-celestial-badges" role="region" aria-label="Mi colección de insignias">
      {showing.map(item=><details key={item.badge.id} className={s.collectionItem} data-badge-id={item.badge.id} data-phase={item.phase}>
        <summary><BadgeMedallion badgeId={item.badge.id} symbol={item.badge.symbol} progress={item.progress} target={item.target} earned={Boolean(item.grant)} revoked={item.revoked} compact/><strong>{item.badge.title}</strong><span className={s.collectionStatus}>{item.grant?<Check size={12} aria-hidden="true"/>:item.phase==='future'||item.revoked?<LockKeyhole size={12} aria-hidden="true"/>:null}{item.label}</span><small>Ver detalle <ChevronDown size={13} aria-hidden="true"/></small></summary>
        <div><p>{item.badge.description}</p>{item.group&&<span className={s.collectionGroup}>{item.group.title}</span>}
          {item.grant?<>{item.grant.condition!==item.badge.description&&<p><b>Condición satisfecha:</b> {item.grant.condition}</p>}<small>{item.grant.source==='automatic'?'Por tu progreso':'Otorgada por CAI'} · {formatPostDate(item.grant.awardedAt!)}</small><button type="button" disabled={state.mode!=='student'} onClick={()=>onShare(item.grant!)} aria-haspopup="dialog">Compartir insignia <ArrowRight size={15} aria-hidden="true"/></button></>:item.revoked?<p>Consulta el motivo en tu historial privado.</p>:item.institutional?<p>Coordinación concede este reconocimiento; no necesitas solicitarlo.</p>:<><progress value={Math.min(item.progress,item.target)} max={item.target} aria-label={`Progreso de ${item.badge.title}`}/><small>{Math.min(item.progress,item.target)} de {item.target} · Cada paso cuenta.</small><button type="button" onClick={()=>continuePractice(item.badge.category)}>{item.badge.category==='retos'?'Continuar en Retos':item.badge.category==='comunidad'?'Ir a Inicio':'Explorar Logros'} <ArrowRight size={15} aria-hidden="true"/></button></>}
        </div>
      </details>)}
    </div>
  </section>
}
