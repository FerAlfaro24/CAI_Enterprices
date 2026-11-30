import type {LeaderboardWindow} from '../server/contracts.ts'

/** Describe the published scores; never predict a position or invent a target. */
export function leaderboardMotivation(window:LeaderboardWindow,ownerId:string){
 const {me,entries}=window
 const period=window.period==='week'?'esta semana':window.period==='month'?'este mes':'en tu recorrido'
 if(me.rank===null)return {headline:'Tu primer punto empieza aquí',detail:`Responde tus retos y empieza a sumar ${period}.`}
 if(me.rank===1)return {headline:window.period==='week'?'¡Lideras la semana!':window.period==='month'?'¡Lideras el mes!':'¡Lideras el Top global!',detail:'Cada día cuenta. Sigue disfrutando el camino.'}
 // Membership matters: an omitted participant can share the tenth person's rank.
 const outsideTop=!entries.some(entry=>entry.member.id===ownerId)
 const target=outsideTop?entries.at(-1):entries.filter(entry=>entry.rank<me.rank!).at(-1)
 if(!target)return {headline:'Tu constancia se nota',detail:'Sigue practicando a tu ritmo.'}
 const difference=target.points-me.points
 if(difference<0)return {headline:'Tu constancia se nota',detail:'Sigue practicando a tu ritmo.'}
 if(difference===0)return outsideTop?{headline:'Igualas el corte del Top 10',detail:'Compartes puesto; se muestran hasta diez personas.'}:{headline:`Compartes puntos con el #${target.rank}`,detail:'Los empates comparten puesto.'}
 if(outsideTop)return {headline:`A ${difference.toLocaleString('es-MX')} puntos del Top 10`,detail:'Para igualar el corte. Los empates comparten puesto.'}
 return {headline:`A ${difference.toLocaleString('es-MX')} puntos del #${target.rank}`,detail:'Para igualar su puntuación. Los empates comparten puesto.'}
}
