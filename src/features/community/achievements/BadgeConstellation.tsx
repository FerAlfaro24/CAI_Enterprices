import {useId} from 'react'
import {Check,LockKeyhole,Sparkles,Star,X,ArrowRight} from 'lucide-react'
import {m,useReducedMotion} from 'motion/react'
import type {BadgeSnapshot} from '../../../../server/contracts'
import type {CommunityConnection} from '../connection'
import {useCommunity} from '../context'
import {BadgeArtwork} from './BadgeArtwork'
import {BadgeMedallion} from './BadgeMedallion'
import {constellations,constellationProgress} from './constellations'
import {CelestialLandscape,ConstellationGlyph} from './CelestialArt'
import s from './constellation.module.css'

export function BadgeHero() {
  return <header className={s.hero}>
    <div className={s.heroArt}><CelestialLandscape telescope/></div>
    <div className={s.heroCopy}><span className={s.kicker}><Sparkles size={17} aria-hidden="true"/> CADA PASO TE HACE BRILLAR</span><h1 id="community-title" tabIndex={-1}>Insignias</h1><p>Colecciona insignias, ilumina constelaciones y alcanza nuevos rangos mientras aprendes inglés.</p></div>
  </header>
}

function RankStars({level}:{level:number}) {
  return <span className={s.rankStars} aria-hidden="true">{Array.from({length:5},(_,i)=><Star key={i} size={27} data-filled={i<level} fill={i<level?'currentColor':'none'}/>)}</span>
}

function BadgeNode({badge,earned,revoked}:{badge:BadgeSnapshot['catalog'][number];earned:boolean;revoked:boolean}) {
  const id=useId(),{dispatch}=useCommunity(),reduced=useReducedMotion()
  const label=earned?'Conseguida':revoked?'Retirada':`${Math.min(badge.progress,badge.target)}/${badge.target} · ${badge.progress?'En progreso':'Por conseguir'}`
  const continuePractice=()=>{
    document.getElementById(id)?.hidePopover()
    dispatch(badge.category==='retos'?{type:'section',section:'challenges'}:badge.category==='comunidad'?{type:'section',section:'home'}:{type:'achievementTab',tab:'mine'})
  }
  return <li data-earned={earned}>
    <m.button type="button" className={s.node} popoverTarget={id} aria-haspopup="dialog" aria-label={`${badge.title}: ${label}. Ver requisito`} whileHover={reduced?undefined:{y:-3}}>
      <BadgeMedallion badgeId={badge.id} symbol={badge.symbol} progress={badge.progress} target={badge.target} earned={earned} revoked={revoked}/>
      <strong>{badge.title}</strong><span className={s.nodeState}>{earned?<Check size={13} aria-hidden="true"/>:revoked?<LockKeyhole size={12} aria-hidden="true"/>:null}{label}</span>
    </m.button>
    <div id={id} popover="auto" role="dialog" aria-labelledby={id+'-title'} className={s.badgeDetail}>
      <button type="button" className={s.close} popoverTarget={id} popoverTargetAction="hide" aria-label="Cerrar detalle de insignia"><X size={20}/></button>
      <BadgeArtwork badgeId={badge.id} symbol={badge.symbol} className={s.detailArt}/><span className={s.kicker}>UNA ESTRELLA DE TU RECORRIDO</span><h2 id={id+'-title'}>{badge.title}</h2><p>{badge.description}</p>
      <strong className={s.detailState}>{label}</strong>
      {!earned&&!revoked&&<progress max={badge.target} value={Math.min(badge.progress,badge.target)} aria-label={`Progreso de ${badge.title}`}/>}
      {revoked?<p>Consulta el motivo en tu historial privado, al final de esta página.</p>:earned?<p>Ya forma parte de tu colección. Compartirla es voluntario.</p>:<><p className={s.detailNote}>Se obtiene al cumplir el requisito; no necesitas solicitarla.</p><button type="button" className={s.continueButton} onClick={continuePractice}>{badge.category==='retos'?'Continuar en Retos':badge.category==='comunidad'?'Ir a Inicio':'Explorar Logros'} <ArrowRight size={17} aria-hidden="true"/></button></>}
    </div>
  </li>
}

const descriptions=['Empieza a participar y crea tu hábito.','Lectura, cine, música y nuevos hábitos.','Lleva tu práctica un poco más lejos.','Un recorrido de auténtica constancia.']

function ConstellationConnections({earned}:{earned:boolean[]}) {
  const three=earned.length===3
  const layouts=three?[
    {name:s.edgesWide,points:[[150,286],[450,66],[750,286]],edges:[[0,1],[1,2],[2,0]]},
    {name:s.edgesPhone,points:[[150,271],[450,51],[750,271]],edges:[[0,1],[1,2],[2,0]]},
  ]:[
    {name:s.edgesWide,points:[[90,273],[270,53],[450,273],[630,53],[810,273]],edges:[[0,1],[1,2],[2,3],[3,4],[4,0]]},
    {name:s.edgesStacked,points:[[150,53],[450,53],[750,53],[150,273],[750,273]],edges:[[0,1],[1,2],[2,4],[4,3],[3,0]]},
    {name:s.edgesPhone,points:[[150,46],[450,46],[750,46],[150,266],[750,266]],edges:[[0,1],[1,2],[2,4],[4,3],[3,0]]},
  ]
  return <svg viewBox="0 0 900 440" preserveAspectRatio="none" aria-hidden="true" className={s.connections}>{layouts.map(layout=><g key={layout.name} className={layout.name}>{layout.edges.map(([from,to])=>{const a=layout.points[from!]!,b=layout.points[to!]!;return <path key={`${from}-${to}`} data-lit={earned[from!]&&earned[to!]} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`}/>})}</g>)}</svg>
}

export function BadgeConstellation({connection}:{connection:CommunityConnection}) {
  const {earned,current,rank,earnedCount,complete,completed}=constellationProgress(connection.badges.grants)
  const currentIndex=constellations.findIndex(item=>item.id===current.id),level=completed+1
  const stars=current.badges.map(id=>connection.badges.catalog.find(badge=>badge.id===id)).filter(badge=>badge!==undefined)
  const upcoming=constellations.slice(currentIndex+1),recap=upcoming.length===0
  return <div className={s.experience}>
    <section className={s.rankBar} aria-label="Mi rango y progreso de insignias">
      <div className={s.rankIdentity}><span className={s.rankMedal} aria-hidden="true"><Star size={37} fill="currentColor"/></span><div><span>Tu rango actual</span><strong>{rank}</strong></div></div>
      <div className={s.rankLevel}><RankStars level={level}/><strong>Rango {level} de 5</strong></div>
      <div className={s.rankProgress}><ConstellationGlyph index={currentIndex}/><div><span>Tu constelación</span><strong>{earnedCount} de {current.badges.length} insignias conseguidas</strong><progress value={earnedCount} max={current.badges.length} aria-label={`Progreso de ${current.title}`}/></div></div>
    </section>
    <div className={s.layout}>
      <section className={s.constellation} aria-labelledby="current-constellation-title">
        <div className={s.landscape}><CelestialLandscape/></div>
        <header><span className={s.kicker}>TU CONSTELACIÓN ACTUAL</span><h2 id="current-constellation-title">{current.title}<Sparkles size={26} aria-hidden="true"/></h2><p>{complete?'Completaste todas las constelaciones. Tu historia sigue creciendo.':`Completa sus ${current.badges.length} insignias para subir a ${current.rank}.`}</p></header>
        <div className={s.map} data-count={stars.length}>
          <ConstellationConnections earned={stars.map(badge=>earned.has(badge.id))}/>
          <ol aria-label={`Insignias de ${current.title}`}>{stars.map(badge=><BadgeNode key={badge.id} badge={badge} earned={earned.has(badge.id)} revoked={connection.badges.grants.some(grant=>grant.badge.id===badge.id&&grant.status==='revoked')}/>)}</ol>
        </div>
        <p className={s.mapHint}>Toca una insignia para ver su requisito y tu progreso.</p>
      </section>
      <aside className={s.future} aria-labelledby="next-constellations-title"><h2 id="next-constellations-title">{recap?'Tu recorrido':'Próximas constelaciones'} <Sparkles size={21} aria-hidden="true"/></h2><p>{complete?'Todo un cielo de pasos conseguidos.':recap?'Estás en la última constelación. Mira todo lo que has avanzado.':'Más caminos por descubrir. Se activan al completar la anterior.'}</p>
        <ol>{(recap?constellations:upcoming).map(group=>{const index=constellations.findIndex(item=>item.id===group.id),done=complete||index<currentIndex;return <li key={group.id} data-world={group.id} data-complete={done} aria-current={recap&&!complete&&index===currentIndex?'step':undefined}>
          <span className={s.futureGlyph}><ConstellationGlyph index={index}/><span>{done?<Check size={15}/>:<LockKeyhole size={14}/>}</span></span>
          <div><h3>{group.title}</h3><p>{descriptions[index]}</p><span className={s.nextRank}>{done?'Rango alcanzado:':'Desbloquea:'} <b>{group.rank}</b><span className={s.futureStars} aria-label={`Rango ${index+2} de 5`}>{Array.from({length:index+2},(_,i)=><Star key={i} size={12} fill="currentColor" aria-hidden="true"/>)}</span></span></div>
        </li>})}</ol>
      </aside>
    </div>
    <details className={s.rules}><summary>Cómo funcionan los rangos</summary><p>Cada constelación completa sube un rango: Destello → Estrella → Constelación → Galaxia → Universo. Las estrellas indican el rango; la barra muestra el avance de la constelación actual. Las insignias que ya conseguiste cuentan.</p><p>Las 18 insignias automáticas forman este recorrido. Los tres reconocimientos especiales de coordinación aparecen en tu colección y no bloquean el avance. Puedes conocer las próximas constelaciones por adelantado; avanzas siguiendo el orden del recorrido.</p></details>
  </div>
}
