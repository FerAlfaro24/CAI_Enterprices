import {useEffect,useRef,useState} from 'react'
import {ArrowRight,Check,Flag,Hand,Users,X} from 'lucide-react'
import {dailyPractice} from '../../../../shared/challenge-practice'
import {studentApi} from '../../local-access/api'
import {useCommunity} from '../context'
import {MemberLink} from '../components/MemberLink'
import {HomeChallengePreview as DemoChallenge,HomeWelcome as DemoWelcome} from './HomeCommunityPanels'
import s from './social-home.module.css'

function Summit(){return <svg className={s.summit} viewBox="0 0 220 240" fill="none" aria-hidden="true"><circle cx="151" cy="80" r="61" fill="var(--sun)"/><path d="M0 240 96 105 123 133 156 74 220 174V240Z" fill="var(--orange)"/><path d="m96 105 27 28 33-59 64 100v66H0Z" fill="var(--orange-strong)"/><path d="m96 105 27 28 33-59-8 74-25 19-21-29-30 2Z" fill="var(--sun-soft)"/><path d="M32 240 86 191 108 194 132 161 152 164 169 136" stroke="var(--sun)" strokeWidth="9" strokeLinecap="round"/><path d="M169 136V72m0 0 35 10-35 12" stroke="var(--on-strong)" strokeWidth="4" strokeLinejoin="round"/><path d="m169 74 33 9-33 10Z" fill="var(--brand-strong)"/><path d="m42 76 7-14m8 18 12-6m116-40 2-13m13 22 9-9" stroke="var(--sun-soft)" strokeWidth="4" strokeLinecap="round"/></svg>}

export function HomeChallengePreview(){
  const {connection,dispatch}=useCommunity()
  if(!connection)return <DemoChallenge/>
  const data=connection.challenges,today=dailyPractice(data.items),done=data.progress.todayAnswered===3,question=data.items.find(q=>!q.attempt)??data.items[0]
  return <section className={s.challenge} aria-labelledby="home-challenge-title"><Summit/><span className={s.eyebrow}><Flag size={17} aria-hidden="true"/> TUS RETOS DE HOY</span><h2 id="home-challenge-title">{done?'¡Lo lograste!':'Un intento.'}<br/>{done?'Cada paso cuenta.':'Algo nuevo.'}</h2><p className={s.question}>{!data.enabled?'La práctica está pausada. Tus respuestas siguen aquí.':done?`${today.correct} aciertos. Mañana te esperan tres nuevas actividades.`:question?.question??'Pronto habrá nuevas preguntas para practicar.'}</p><div className={s.progress} aria-label="Tu progreso de hoy">{data.items.map((q,index)=><span key={q.id} data-result={q.attempt?(q.attempt.correct?'correct':'incorrect'):'pending'} aria-label={`Actividad ${index+1}: ${q.attempt?(q.attempt.correct?'correcta':'incorrecta'):'pendiente'}`}>{q.attempt?(q.attempt.correct?<Check size={15}/>:<X size={15}/>):index+1}</span>)}<b>{data.progress.todayAnswered}/3 · {today.points} pts hoy</b></div><button className={s.practice} type="button" onClick={()=>dispatch({type:'section',section:'challenges'})}>{done||!data.enabled?'Ver mis respuestas':'¡Practicar hoy!'}<ArrowRight size={20} aria-hidden="true"/></button><small>Tres preguntas nuevas cada día · Hora CDMX</small></section>
}

export function HomeWelcome(){
  const {connection}=useCommunity()
  const [sent,setSent]=useState<string[]>([]),[loading,setLoading]=useState(true),[sending,setSending]=useState(''),[error,setError]=useState(''),[status,setStatus]=useState('')
  const [now,setNow]=useState(()=>Date.now()),writing=useRef(false),owner=connection?.user.publicId
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30_000);return()=>clearInterval(timer)},[])
  useEffect(()=>{
    if(!owner)return
    let active=true
    void studentApi.welcomes().then(data=>{if(active)setSent(data.sent)}).catch(()=>{if(active)setError('No pudimos comprobar tus bienvenidas. Vuelve a cargar la comunidad.')}).finally(()=>{if(active)setLoading(false)})
    return()=>{active=false}
  },[owner])
  if(!connection)return <DemoWelcome/>
  const newcomers=connection.members.filter(member=>!member.institution&&member.id!==owner&&Date.parse(member.joinedAt)<=now&&Date.parse(member.joinedAt)>=now-7*86400000).slice().sort((a,b)=>b.joinedAt.localeCompare(a.joinedAt)).slice(0,4)
  const greet=async(id:string)=>{
    if(writing.current||sent.includes(id))return
    writing.current=true;setSending(id);setError('');setStatus('')
    try{await studentApi.welcome(id);setSent(previous=>[...previous,id]);setStatus('¡Saludo enviado! Tu compañero lo verá en sus notificaciones.')}
    catch(error){setError(error instanceof Error?error.message:'No pudimos enviar la bienvenida. Inténtalo de nuevo.');connection.handleFailure(error)}
    finally{writing.current=false;setSending('')}
  }
  return <section className={s.welcome} aria-labelledby="home-welcome-title"><span className={s.eyebrow}><Users size={20} aria-hidden="true"/> NUEVAS PERSONAS ESTA SEMANA</span><h2 id="home-welcome-title">Un hello puede ser el comienzo.</h2><p>Conoce a quienes llegaron en los últimos siete días.</p>{newcomers.length?<div className={s.people}>{newcomers.map(member=><div key={member.id}><MemberLink member={member} avatar/><strong><MemberLink member={member}/></strong><button type="button" className={s.greet} aria-label={`${sent.includes(member.id)?'Bienvenida enviada a':'Dar la bienvenida a'} ${member.alias}`} disabled={loading||Boolean(error&&loading)||Boolean(sending)||sent.includes(member.id)} onClick={()=>{void greet(member.id)}}>{sent.includes(member.id)?<><Check size={14}/> Enviada</>:<><Hand size={14}/>{sending===member.id?'Enviando…':'Saludar'}</>}</button></div>)}</div>:<p className={s.noPeople}>Por ahora estamos todos al día. Las próximas incorporaciones aparecerán aquí.</p>}<p className={s.feedback} role="status">{status}</p>{error&&<p className={s.error} role="alert">{error}</p>}</section>
}
