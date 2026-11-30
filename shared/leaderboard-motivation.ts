import type {LeaderboardWindow} from '../server/contracts.ts'

/** Describe the published scores; never predict a position or invent a target. */
export function leaderboardMotivation(window:LeaderboardWindow){
 const {me,entries}=window
 if(me.rank===null)return {headline:'Tu primer punto empieza aquí',detail:'Responde tus retos y empieza a sumar esta semana.'}
 if(me.rank===1)return {headline:'¡Lideras la semana!',detail:'Cada día cuenta. Sigue disfrutando el camino.'}
 const target=me.rank>3?entries[Math.min(2,entries.length-1)]:entries.filter(entry=>entry.rank<me.rank!).at(-1)
 if(!target)return {headline:'Tu constancia se nota',detail:'Sigue practicando a tu ritmo.'}
 const difference=target.points-me.points
 if(difference<=0)return {headline:`Compartes puntos con el #${target.rank}`,detail:'Los empates comparten puesto.'}
 return {headline:`A ${difference.toLocaleString('es-MX')} puntos del #${target.rank}`,detail:'Para igualar su puntuación. Los empates comparten puesto.'}
}
