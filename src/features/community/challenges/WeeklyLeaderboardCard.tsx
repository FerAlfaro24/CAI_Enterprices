import {useId} from 'react'
import {ArrowRight,Crown,Sparkles,Target,Trophy} from 'lucide-react'
import type {LeaderboardEntry,LeaderboardWindow} from '../../../../server/contracts'
import {leaderboardMotivation} from '../../../../shared/leaderboard-motivation'
import type {CommunityConnection} from '../connection'
import {publicMember} from '../connection'
import {MemberLink} from '../components/MemberLink'
import {Avatar} from '../components/ui'
import {useCommunity} from '../context'
import {useLeaderboards} from './useLeaderboards'
import s from './weekly-card.module.css'

function Laurels(){return <svg className={s.laurels} viewBox="0 0 120 90" fill="none" aria-hidden="true"><g stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M42 79Q12 60 24 18M78 79Q108 60 96 18"/></g><g fill="currentColor">{[0,1,2,3,4].map(index=><g key={index}><ellipse cx={19+index*2} cy={25+index*10} rx="3.5" ry="8" transform={`rotate(${-35-index*5} ${19+index*2} ${25+index*10})`}/><ellipse cx={30+index*2} cy={30+index*10} rx="3.5" ry="8" transform={`rotate(${30+index*5} ${30+index*2} ${30+index*10})`}/><ellipse cx={101-index*2} cy={25+index*10} rx="3.5" ry="8" transform={`rotate(${35+index*5} ${101-index*2} ${25+index*10})`}/><ellipse cx={90-index*2} cy={30+index*10} rx="3.5" ry="8" transform={`rotate(${-30-index*5} ${90-index*2} ${30+index*10})`}/></g>)}</g></svg>}
function dateLabel(window:LeaderboardWindow){
 if(!window.startDay||!window.endDay)return 'Esta semana'
 const format=new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'short',timeZone:'UTC'})
 return `${format.format(new Date(window.startDay+'T12:00:00Z'))} — ${format.format(new Date(Date.parse(window.endDay+'T12:00:00Z')-86400000))}`
}
function WeeklyPodium({entries,owner}:{entries:LeaderboardEntry[];owner:string}){
 return <ol className={s.podium} aria-label="Los tres primeros de la semana" data-count={entries.length}>{entries.map((entry,index)=><li key={entry.member.id} data-slot={index} data-rank={entry.rank} data-me={entry.member.id===owner} data-leaderboard-member={entry.member.id}>
  <div className={s.portrait}>{entry.rank===1?<><Crown className={s.crown} size={30} aria-hidden="true"/><Laurels/></>:<Sparkles className={s.twinkle} size={16} aria-hidden="true"/>}<MemberLink member={publicMember(entry.member)} avatar/></div>
  <div className={s.platform}><b className={s.rank}>#{entry.rank}</b><strong className={s.name}><MemberLink member={publicMember(entry.member)}/></strong><span className={s.score}>{entry.points.toLocaleString('es-MX')} <small>pts</small></span>{entry.tied&&<span className={s.tie}>Puesto compartido</span>}</div>
 </li>)}</ol>
}
export function WeeklyLeaderboardCard({connection}:{connection:CommunityConnection}){
 const {dispatch}=useCommunity(),id=useId(),{data,loading,error,refresh}=useLeaderboards(connection)
 const window=data?.week,owner=connection.user.publicId
 const own=publicMember({id:owner,displayName:connection.user.displayName,avatarColor:connection.user.avatarColor,avatarPath:connection.user.avatarPath})
 const motivation=window?leaderboardMotivation(window,owner):null
 return <section className={s.card} aria-labelledby={id}><div className={s.rays} aria-hidden="true"/><header className={s.heading}><Trophy size={29} className={s.trophy} aria-hidden="true"/><div><h2 id={id}>Top de la semana <span aria-hidden="true">✦</span></h2><p>Tres preguntas al día. ¡Muchas formas de llegar lejos!</p></div></header>
  {loading&&!data&&<p className={s.loading} role="status">Preparando el podio…</p>}
  {error&&<div className={s.error} role="alert"><p>{error}</p><button type="button" disabled={loading} onClick={()=>{void refresh()}}>Volver a intentar</button></div>}
  {window&&<><div className={s.period}><span>{dateLabel(window)}</span><span>{window.participants} {window.participants===1?'participante':'participantes'}</span></div><div className={s.stage}>{window.entries.length?<WeeklyPodium entries={window.entries.slice(0,3)} owner={owner}/>:<div className={s.empty}><Sparkles size={34} aria-hidden="true"/><strong>El primer paso puede ser tuyo.</strong><p>Responde tus retos para estrenar el podio.</p></div>}</div>
   <aside className={s.standing} aria-label="Mi lugar en la clasificación"><div className={s.self}><Avatar member={own}/><div><strong>Tu lugar: {window.me.rank===null?'—':`#${window.me.rank}`}</strong><b>{window.me.points.toLocaleString('es-MX')} <small>pts</small></b></div></div><div className={s.motivation}><Target size={20} aria-hidden="true"/><div><strong>{motivation?.headline}</strong><p>{motivation?.detail}</p></div></div></aside>
   {!!window.entries.length&&<details className={s.complete}><summary>Ver el Top completo <ArrowRight size={17} aria-hidden="true"/></summary><ol aria-label="Top 10 de la semana">{window.entries.map(entry=><li key={entry.member.id} data-me={entry.member.id===owner}><b>#{entry.rank}</b><MemberLink member={publicMember(entry.member)} avatar small/><div><strong><MemberLink member={publicMember(entry.member)}/></strong>{entry.tied&&<small>Puesto compartido</small>}</div><span>{entry.points.toLocaleString('es-MX')} <small>pts</small></span></li>)}</ol><p>Hasta diez participantes. Los empates comparten puesto. Semana de lunes a domingo, hora CDMX.</p></details>}</>}
  <button className={s.practice} type="button" onClick={()=>dispatch({type:'section',section:'challenges'})}>Ir a Retos <ArrowRight size={15} aria-hidden="true"/></button>
 </section>
}
