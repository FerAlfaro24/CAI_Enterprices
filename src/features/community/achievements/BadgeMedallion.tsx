import {BadgeArtwork} from './BadgeArtwork'
import s from './constellation.module.css'

export function BadgeMedallion({badgeId,symbol,progress,target,earned,revoked=false,compact=false}:{badgeId:string;symbol:string;progress:number;target:number;earned:boolean;revoked?:boolean;compact?:boolean}) {
  const ratio=target>0?Math.max(0,Math.min(1,progress/target)):0
  const phase=earned?'earned':revoked?'revoked':ratio>0?'progress':'dormant'
  return <span className={`${s.medallion} ${compact?s.collectionMedallion:''}`} data-phase={phase} aria-hidden="true">
    <svg className={s.medalRing} viewBox="0 0 100 100" focusable="false"><circle cx="50" cy="50" r="46" pathLength="100"/><circle className={s.ringValue} cx="50" cy="50" r="46" pathLength="100" strokeDasharray={`${earned?100:ratio*100} 100`}/></svg>
    <BadgeArtwork badgeId={badgeId} symbol={symbol}/>
  </span>
}
