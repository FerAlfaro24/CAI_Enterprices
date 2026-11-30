import {dailyPractice,practiceAreas,practiceDateLabel} from '../../../../shared/challenge-practice'
import {useDailyRenewal} from './useDailyRenewal'
import {useRef,useState} from 'react'
import {ArrowRight,BookOpen,CalendarDays,Layers,MessageCircle,Sparkles,Trophy} from 'lucide-react'
import type {DailyQuestion} from '../../local-access/api'
import type {CommunityConnection} from '../connection'
import {ChallengeQuestionPanel} from './ChallengeQuestionPanel'
import {DailyMission} from './DailyMission'
import {DailyPracticeSummary} from './DailyPracticeSummary'
import {ChallengeLeaderboard} from './ChallengeLeaderboard'
import {PracticeBackpackArt,PracticeSummitArt} from './PracticeArt'
import s from './daily-experience.module.css'

const icons=[BookOpen,Layers,MessageCircle]
function adapter(q:DailyQuestion){return {...q,correctIndex:q.attempt?.correctIndex??-1,explanation:q.attempt?.explanation??'',example:q.attempt?.example??''}}
export function ConnectedChallengesView({connection}:{connection:CommunityConnection}){
 const {challenges:data}=connection,progress=data.progress,today=dailyPractice(data.items)
 const [selection,setSelection]=useState(()=>today.nextId??data.items[0]?.id??'')
 const question=data.items.find(q=>q.id===selection)??data.items.find(q=>!q.attempt)??data.items[0],next=data.items.find(q=>!q.attempt&&q.id!==question?.id)
 const [initialCompleted]=useState(progress.todayAnswered),[updating,setUpdating]=useState(false),renewing=useRef(false),renewal=useDailyRenewal(data.serverTime,data.nextRefreshAt)
 const Icon=icons[question?.slot??0]??BookOpen
 const select=(id:string)=>{setSelection(id);requestAnimationFrame(()=>{const panel=document.getElementById('daily-question');panel?.focus();panel?.scrollIntoView({block:'start',behavior:'instant'})})}
 const refresh=async()=>{if(renewing.current||connection.busy)return;renewing.current=true;setUpdating(true);try{await connection.refresh()}finally{renewing.current=false;setUpdating(false)}}
 return <div className={s.page}>
  <header className={s.hero}><div><span className={s.kicker}><Sparkles size={18} aria-hidden="true"/> RETOS DIARIOS</span><h1 id="community-title" tabIndex={-1}>Pequeñas victorias <em>diarias.</em></h1><p>Practica inglés con 3 retos breves cada día: gramática, vocabulario y vida diaria. Un pequeño paso también te lleva lejos.</p></div><div className={s.summit}><PracticeSummitArt/></div></header>
  <div className={s.introduction}><details><summary>¿Cómo funcionan los tres retos?</summary><p>Elige una actividad y responde una sola vez. Sumas 5 puntos por participar y 10 extra por acertar. Lee la explicación: revisar una respuesta guardada no vuelve a sumar puntos.</p><p>Completar las tres cuenta como un día de práctica, aunque haya errores. Los temas pueden reaparecer para reforzar lo aprendido. Es práctica de inglés, no una calificación de tu curso.</p></details><a href="#challenge-leaderboards"><Trophy size={16} aria-hidden="true"/> Ver clasificación <ArrowRight size={16} aria-hidden="true"/></a></div>
  {!data.enabled&&<p className={s.notice} role="status">Coordinación pausó los retos. Puedes seguir revisando tus respuestas guardadas.</p>}
  {renewal.expired&&<p className={s.notice} role="status">Ya cambió el día de práctica. Actualiza tus retos para ver las nuevas preguntas; tu progreso está guardado.</p>}
  {progress.todayAnswered===3&&<div className={s.finishBanner}><DailyPracticeSummary compact data={data} celebrate={initialCompleted<3} onSelect={select}/></div>}
  <div className={s.practiceGrid}><div id="daily-question" role="region" aria-label="Actividad seleccionada" tabIndex={-1} className={s.questionShell}>{question?<>
   <header className={s.questionHeading}><span className={s.lane}><Icon size={19} aria-hidden="true"/>{practiceAreas[question.slot]} · Reto {question.slot+1}</span><span className={s.step} aria-label={`Actividad ${question.slot+1} de 3`}>{question.slot+1} de 3 <i aria-hidden="true">{data.items.map(item=><b key={item.id} data-active={item.id===question.id} data-result={item.attempt?(item.attempt.correct?'correct':'incorrect'):'pending'}/>)}</i></span></header>
   <ChallengeQuestionPanel key={question.id+'-'+question.revision} challenge={adapter(question)} attempt={question.attempt??undefined} expired={renewal.expired} activityLabel={practiceAreas[question.slot]} submitLabel="Comprobar respuesta" illustration={<PracticeBackpackArt/>}/>
   {question.previousGroup&&<p className={s.helper}>Este resultado pertenece a tu práctica anterior. Se conserva en tu recorrido.</p>}
   {question.attempt&&next&&<button type="button" className={s.nextQuestion} disabled={renewal.expired||connection.busy} onClick={()=>select(next.id)}>Siguiente: {practiceAreas[next.slot]} <ArrowRight size={18} aria-hidden="true"/></button>}
  </>:<div className={s.noQuestions}><BookOpen size={38} aria-hidden="true"/><h2>Hoy no hay preguntas disponibles.</h2><p>Puedes actualizar más tarde o consultar tus respuestas anteriores en Mi espacio.</p></div>}{data.enabled&&data.items.length>0&&data.items.length<3&&<p className={s.helper}>Hay {data.items.length} actividades disponibles. Cuando coordinación habilite las restantes, aparecerán aquí.</p>}</div><DailyMission connection={connection} selectedId={question?.id} onSelect={select}/></div>
  <ChallengeLeaderboard connection={connection}/>
  <footer className={s.renewal} aria-label="Renovación de los retos"><CalendarDays size={29} aria-hidden="true"/><div><span>{practiceDateLabel(data.day)}</span><strong>Nuevos retos: {renewal.label.toLowerCase()}</strong><p>Tres preguntas nuevas a medianoche, hora de Ciudad de México.</p></div><button type="button" disabled={updating||connection.busy} onClick={()=>{void refresh()}}>{updating?'Actualizando…':'Actualizar mis retos'} <ArrowRight size={16} aria-hidden="true"/></button></footer>
 </div>
}
