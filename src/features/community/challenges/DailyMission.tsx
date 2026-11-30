import {BookOpen,Check,Flame,Layers,MessageCircle,Sparkles,X} from 'lucide-react'
import {dailyPractice,practiceAreas} from '../../../../shared/challenge-practice'
import type {CommunityConnection} from '../connection'
import {usePracticeWeek} from './usePracticeWeek'
import s from './daily-experience.module.css'

const icons=[BookOpen,Layers,MessageCircle]
export function DailyMission({connection,selectedId,onSelect}:{connection:CommunityConnection;selectedId?:string;onSelect:(id:string)=>void}){
 const data=connection.challenges,{progress}=data,today=dailyPractice(data.items),week=usePracticeWeek(connection)
 return <section className={s.mission} aria-label="Tu progreso en los retos">
  <header className={s.missionHeading}><div><span className={s.kicker}>TU CONSTANCIA TIENE PODER</span><h2>{progress.currentStreak?`${progress.currentStreak} ${progress.currentStreak===1?'día':'días'} de racha`:'Tu primer paso, hoy.'}</h2><p>{progress.currentStreak?'Tres respuestas al día van formando el hábito.':'Un poco de inglés también puede ser un gran comienzo.'}</p></div><Flame className={s.flame} size={64} strokeWidth={1.3} aria-hidden="true"/></header>
  <div className={s.weekHeading}><strong>Últimos 7 días</strong><span>✓ Tres retos respondidos</span></div>
  <ol className={s.week} aria-label="Tu práctica en los últimos siete días">{week.days.map(day=><li key={day.day} data-state={day.state} aria-current={day.today?'date':undefined} title={day.date} aria-label={`${day.date}: ${day.state==='unknown'?'datos no cargados':`${day.answered} de 3 respuestas guardadas`}`}><small>{day.label}</small><span aria-hidden="true">{day.state==='complete'?<Check size={17}/>:day.state==='partial'?day.answered:day.state==='unknown'?'—':'·'}</span></li>)}</ol>
  {week.loading&&<p className={s.historyStatus} role="status">Consultando tu semana…</p>}{week.error&&<p className={s.historyStatus} role="status">{week.error} <button type="button" disabled={week.loading} onClick={()=>{void week.retry()}}>Volver a cargar</button></p>}
  <div className={s.scores}><div><Sparkles size={25} aria-hidden="true"/><span>Puntos de hoy<strong>{today.points.toLocaleString('es-MX')} <small>/ 45</small></strong></span></div><div><Layers size={25} aria-hidden="true"/><span>Puntos acumulados<strong>{progress.points.toLocaleString('es-MX')} <small>pts</small></strong></span></div></div>
  <div className={s.progressHeading}><h3>Tu progreso de hoy</h3><span>{progress.todayAnswered} de 3 completados</span></div>
  <div className={s.progressTrack} role="progressbar" aria-label="Preguntas completadas hoy" aria-valuemin={0} aria-valuemax={3} aria-valuenow={progress.todayAnswered} aria-valuetext={`${progress.todayAnswered} de 3 respondidas; ${today.correct} aciertos; ${today.review} para repasar`}><span style={{width:`${Math.min(3,progress.todayAnswered)/3*100}%`}}/></div>
  <nav className={s.missionActivities} aria-label="Preguntas de hoy">{data.items.map(question=>{const Icon=icons[question.slot]??BookOpen,result=question.attempt?(question.attempt.correct?'correct':'incorrect'):'pending';return <button type="button" key={question.id} onClick={()=>onSelect(question.id)} aria-current={question.id===selectedId?'step':undefined} data-result={result} aria-label={`Pregunta ${question.slot+1}: ${practiceAreas[question.slot]}${question.attempt?(question.attempt.correct?' · Respuesta correcta':' · Respuesta incorrecta'):' · Sin responder'}`}><Icon size={21} aria-hidden="true"/><strong>{practiceAreas[question.slot]}</strong><small>{question.attempt?`+${question.attempt.points} pts`:'Hasta 15 pts'}</small><span>{question.attempt?<>{question.attempt.correct?<Check size={13}/>:<X size={13}/>} {question.attempt.correct?'Acierto':'Para repasar'}</>:'Por responder'}</span></button>})}</nav>
  <p className={s.scoringNote}>+5 por responder y +10 si aciertas. Un error también cuenta como actividad completada.</p>
 </section>
}
