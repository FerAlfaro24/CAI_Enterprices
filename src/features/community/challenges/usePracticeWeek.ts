import {useCallback,useEffect,useRef,useState} from 'react'
import {ApiError,challengesApi} from '../../local-access/api'
import type {CommunityConnection} from '../connection'

type HistorySample={day:string;counts:Record<string,number>;coveredFrom:string|null}
async function loadWeek(day:string):Promise<HistorySample>{
 const first=await challengesApi.history(),items=[...first.items]
 const start=new Date(Date.parse(day+'T12:00:00Z')-6*86400000).toISOString().slice(0,10)
 let cursor=first.nextCursor
 if(cursor&&(!items.length||items.every(item=>item.day>=start))){const second=await challengesApi.history(cursor);items.push(...second.items);cursor=second.nextCursor}
 const counts:Record<string,number>={}
 for(const item of items)if(item.attempt&&item.day>=start&&item.day<day)counts[item.day]=(counts[item.day]??0)+1
 const oldest=items.map(item=>item.day).sort()[0]
 return {day,counts,coveredFrom:cursor?(oldest??day):null}
}
/** Lee solo el historial privado existente; un fallo no bloquea las preguntas. */
export function usePracticeWeek(connection:CommunityConnection){
 const {day}=connection.challenges,[sample,setSample]=useState<HistorySample|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true)
 const sequence=useRef(0),{handleFailure}=connection
 const read=useCallback(()=>{
  const version=++sequence.current
  return loadWeek(day).then(sample=>{
   if(version===sequence.current){setSample(sample);setError('')}
  }).catch((error:unknown)=>{if(version===sequence.current){if(error instanceof ApiError&&error.status===401)handleFailure(error);setError('No pudimos cargar tu semana. Tu progreso de hoy sigue disponible.')}})
   .finally(()=>{if(version===sequence.current)setLoading(false)})
 },[day,handleFailure])
 // El pasado se lee al entrar o cambiar de día; hoy viene de la instantánea viva.
 useEffect(()=>{const generation=sequence;void read();return()=>{generation.current++}},[read])
 const days=Array.from({length:7},(_,i)=>{
  const value=new Date(Date.parse(day+'T12:00:00Z')-(6-i)*86400000),key=value.toISOString().slice(0,10),today=key===day
  const answered=today?connection.challenges.progress.todayAnswered:sample?.day===day?sample.counts[key]??0:0
  const known=today||Boolean(sample?.day===day&&(!sample.coveredFrom||key>=sample.coveredFrom))
  return {day:key,label:new Intl.DateTimeFormat('es-MX',{weekday:'short',timeZone:'UTC'}).format(value),date:new Intl.DateTimeFormat('es-MX',{dateStyle:'long',timeZone:'UTC'}).format(value),today,answered,state:!known?'unknown':answered===3?'complete':answered>0?'partial':'empty'}
 })
 return {days,loading,error,retry:()=>{setLoading(true);return read()}}
}
