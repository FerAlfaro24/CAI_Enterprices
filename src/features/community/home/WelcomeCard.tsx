import {useEffect,useRef,useState} from 'react'
import {ArrowRight,Check,Hand,Sparkles,Users} from 'lucide-react'
import {studentApi} from '../../local-access/api'
import {useCommunity} from '../context'
import {MemberLink} from '../components/MemberLink'
import {Avatar} from '../components/ui'
import {HomeWelcome as DemoWelcome} from './HomeCommunityPanels'
import {WelcomeGarden} from './WelcomeGarden'
import s from './welcome-card.module.css'

export function HomeWelcome(){
 const {connection}=useCommunity()
 const [sent,setSent]=useState<string[]>([]),[loading,setLoading]=useState(true),[sending,setSending]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState(''),[selected,setSelected]=useState(''),[retry,setRetry]=useState(0)
 const [now,setNow]=useState(()=>Date.now()),writing=useRef(false),owner=connection?.user.publicId
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30_000);return()=>clearInterval(timer)},[])
 useEffect(()=>{
  if(!owner)return
  let active=true
  void studentApi.welcomes().then(data=>{if(active)setSent(data.sent)}).catch(()=>{if(active)setError('No pudimos comprobar tus bienvenidas. Inténtalo de nuevo.')}).finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[owner,retry])
 if(!connection)return <DemoWelcome/>
 const newcomers=connection.members.filter(member=>!member.institution&&member.id!==owner&&Date.parse(member.joinedAt)<=now&&Date.parse(member.joinedAt)>=now-7*86400000).slice().sort((a,b)=>b.joinedAt.localeCompare(a.joinedAt)).slice(0,4)
 const person=newcomers.find(member=>member.id===selected)??newcomers[0]
 const delivered=person?sent.includes(person.id):false
 const greet=async()=>{
  if(!person||writing.current||loading||delivered)return
  const recipient=person.id
  writing.current=true;setSending(true);setError('');setStatus('')
  try{await studentApi.welcome(recipient);setSent(previous=>[...new Set([...previous,recipient])]);setStatus('¡Bienvenida enviada! Tu compañero la verá en sus notificaciones.')}
  catch(error){setError(error instanceof Error?error.message:'No pudimos enviar la bienvenida. Inténtalo de nuevo.');connection.handleFailure(error)}
  finally{writing.current=false;setSending(false)}
 }
 return <section className={s.card} aria-labelledby="home-welcome-title"><div className={s.art}><WelcomeGarden/></div><span className={s.kicker}><Users size={17} aria-hidden="true"/> NUEVAS PERSONAS ESTA SEMANA</span><h2 id="home-welcome-title">¡Qué bueno tenerles aquí! <Sparkles size={18} aria-hidden="true"/></h2><p className={s.intro}>Nuevas voces, experiencias e historias que enriquecen nuestra comunidad.</p>{person?<><div className={s.people} role="group" aria-label="Elige a quién dar la bienvenida">{newcomers.map(member=><div key={member.id} className={s.person}><button type="button" className={s.pick} aria-label={`Elegir a ${member.alias}`} aria-pressed={member.id===person.id} disabled={sending} onClick={()=>{setSelected(member.id);setStatus('')}}><Avatar member={member}/>{sent.includes(member.id)&&<span className={s.check} aria-hidden="true"><Check size={11} strokeWidth={3}/></span>}</button><strong title={member.alias}><MemberLink member={member}/></strong></div>)}</div><div className={s.action}><span className={s.hint}>Elige un avatar para saludar</span><button type="button" className={s.greet} disabled={loading||sending||delivered} onClick={()=>{void greet()}}>{delivered?<Check size={18}/>:<Hand size={18}/>}<span>{loading?'Preparando…':sending?'Enviando…':delivered?'Bienvenida enviada':`Saludar a ${person.alias.split(/\s+/)[0]}`}</span>{!delivered&&<ArrowRight size={18}/>}</button></div></>:<p className={s.empty}>Las nuevas incorporaciones aparecerán aquí durante sus primeros siete días.</p>}<p className={s.feedback} role="status">{status}</p>{error&&<div className={s.error} role="alert"><p>{error}</p><button type="button" onClick={()=>{setLoading(true);setError('');setRetry(value=>value+1)}}>Volver a intentar</button></div>}</section>
}
