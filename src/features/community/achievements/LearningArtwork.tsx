import {useId} from 'react'
import type {LearningCategory} from '../../../../server/contracts'

/** Ilustración cultural original, decorativa y sin imágenes o textos de obras reales. */
function ArtworkDefs({id}:{id:string}) {
 return <defs>
  <linearGradient id={id+'paper'} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#FFF2CE"/><stop offset=".55" stopColor="#F2D79D"/><stop offset="1" stopColor="#D4A96A"/></linearGradient>
  <linearGradient id={id+'gold'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFE1A0"/><stop offset=".5" stopColor="#DFA34D"/><stop offset="1" stopColor="#B9782C"/></linearGradient>
  <linearGradient id={id+'cover'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#337A6A"/><stop offset="1" stopColor="#174C43"/></linearGradient>
  <linearGradient id={id+'disc'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#181D1E"/><stop offset=".5" stopColor="#47413A"/><stop offset="1" stopColor="#191E20"/></linearGradient>
  <filter id={id+'shadow'} x="-25%" y="-25%" width="150%" height="165%"><feDropShadow dx="1" dy="5" stdDeviation="4" floodColor="#38261F" floodOpacity=".22"/></filter>
 </defs>
}

function ReadingMotif({id}:{id:string}) {
 return <g>
  <g transform="rotate(-9 100 110)"><rect x="39" y="79" width="116" height="31" rx="5" fill="#A34C2E"/><path d="M49 84h99v19H49c-5-5-5-13 0-19" fill="#F4D9A2"/><path d="M54 89h89M53 95h90" stroke="#C8A36A" strokeWidth="1.3"/><rect x="49" y="50" width="122" height="32" rx="5" fill={'url(#'+id+'cover)'}/><path d="M59 56h105v19H59c-5-5-5-13 0-19" fill="#F9E6B9"/><path d="M69 52v28m81-28v28" stroke="#D8AC62" strokeWidth="2"/></g>
  <path d="M24 193c46-6 90 1 132 17 40-17 88-24 137-17l-3 16c-44-1-86 4-132 18-48-14-93-19-134-17Z" fill="#A55430" stroke="#783E28" strokeWidth="2"/>
  <path d="M28 189c41-11 85-9 127 14 45-25 94-29 137-15l-6 17c-43-3-89 3-129 16-43-12-88-17-132-14Z" fill="#E9BF78"/>
  <path d="M36 134c42-16 80-5 119 27v48c-38-28-85-34-126-12Z" fill={'url(#'+id+'paper)'}/>
  <path d="M155 161c42-32 82-44 128-26l10 61c-47-22-93-14-138 13Z" fill={'url(#'+id+'paper)'}/>
  <path d="M155 162v46" stroke="#B48242" strokeWidth="3"/>
  <g stroke="#B98D50" strokeWidth="1.4" opacity=".7"><path d="M47 146c32-9 65 0 96 20m-98-8c33-9 65 0 98 21m-101-9c33-8 68 0 101 21m-104-9c35-9 68-1 104 20M170 166c31-21 63-29 97-20m-97 33c34-22 66-29 100-21m-100 33c34-21 67-28 103-20m-103 31c36-20 69-27 106-20"/></g>
  <path d="m225 188 9-2 6 31-10-5-6 8Z" fill="#B64C34"/>
 </g>
}

function MusicMotif({id,headphones=true}:{id:string;headphones?:boolean}) {
 return <g>
  <circle cx="171" cy="130" r="87" fill={'url(#'+id+'disc)'}/>
  {[78,69,60,51,42].map(r=><circle key={r} cx="171" cy="130" r={r} stroke="#9E8D72" strokeWidth=".8" opacity=".48"/>)}
  <circle cx="171" cy="130" r="31" fill={'url(#'+id+'gold)'}/><circle cx="171" cy="130" r="13" fill="#C16736"/><circle cx="171" cy="130" r="4" fill="#EED7A3"/>
  <g transform="rotate(-13 83 144)"><rect x="18" y="71" width="115" height="137" rx="3" fill="#B25C35" stroke="#F9D68B" strokeWidth="3"/><path d="M20 161c29-28 48-19 64-42 17-22 33-29 47-29v116H20Z" fill="#EFA950"/><path d="M21 183c29-28 63-5 110-35v58H21Z" fill="#496E58"/><path d="M64 111v30m0-21 24-5v25m-24 0c-12-7-20 11-8 12 8 2 10-4 8-12m24-2c-12-5-18 10-8 12 7 1 10-5 8-12" stroke="#FFE4A7" strokeWidth="3" strokeLinecap="round"/></g>
  {headphones&&<g><path d="M103 90c-6-98 132-102 141-5" stroke="#6D4A2D" strokeWidth="17" strokeLinecap="round"/><path d="M103 87c-5-87 131-94 141-2" stroke={'url(#'+id+'gold)'} strokeWidth="11" strokeLinecap="round"/><rect x="89" y="81" width="26" height="63" rx="12" fill="#D39340" stroke="#FFE2A1" strokeWidth="3" transform="rotate(-8 102 112)"/><rect x="106" y="87" width="13" height="53" rx="6" fill="#4A3530" transform="rotate(-8 112 112)"/><rect x="229" y="80" width="26" height="64" rx="12" fill="#D39340" stroke="#FFE2A1" strokeWidth="3" transform="rotate(9 242 112)"/><rect x="225" y="86" width="13" height="53" rx="6" fill="#4A3530" transform="rotate(9 232 112)"/></g>}
 </g>
}

function ScreenMotif({id}:{id:string}) {
 return <g>
  <path d="M76 81h172v122H76Z" fill="#242F30" stroke="#C9A05D" strokeWidth="3"/><path d="M84 106h155v86H84Z" fill="#3D4540"/>
  <path d="m142 126 36 23-36 22Z" fill={'url(#'+id+'gold)'}/>
  <g transform="rotate(-12 77 81)"><rect x="75" y="56" width="176" height="27" rx="3" fill="#F8E5B4" stroke="#4A4939" strokeWidth="2"/>{[78,121,164,207].map(x=><path key={x} d={`m${x} 57 20 25h23l-20-25Z`} fill="#2C3938"/>)}</g>
  <circle cx="78" cy="85" r="6" fill="#D5B67D"/><circle cx="78" cy="85" r="2" fill="#54442D"/>
  <path d="M244 215c21 8 58 4 58-12s-24-18-23-5c0 17 31 21 32-12" stroke="#C48D45" strokeWidth="9"/>
  <circle cx="255" cy="174" r="42" fill={'url(#'+id+'gold)'} stroke="#F9DDA4" strokeWidth="2"/>
  {[[255,148],[279,166],[270,194],[239,194],[231,165]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="9" ry="12" transform={`rotate(${i*72} ${x} ${y})`} fill="#3D4540"/>)}<circle cx="255" cy="174" r="6" fill="#F9E8BE"/>
  <path d="M24 180h37l-5 42H29Z" fill="#E9C17E" stroke="#B47A36" strokeWidth="2"/><path d="m34 181 1 38m11-38-1 38m10-38-3 38" stroke="#B45B37" strokeWidth="5"/><g fill="#FFF0C6">{[[29,177],[38,173],[48,174],[57,178],[44,182]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8"/>)}</g>
 </g>
}

function LeafSprig(){return <g stroke="#738951" strokeWidth="2"><path d="M0 115C33 70 24 40 31 0"/><g fill="#95A363"><ellipse cx="17" cy="77" rx="8" ry="23" transform="rotate(-42 17 77)"/><ellipse cx="29" cy="62" rx="8" ry="23" transform="rotate(43 29 62)"/><ellipse cx="21" cy="36" rx="7" ry="22" transform="rotate(-35 21 36)"/><ellipse cx="34" cy="15" rx="7" ry="21" transform="rotate(25 34 15)"/></g></g>}

export function LearningArtwork({category}:{category?:LearningCategory}) {
 const id=useId()
 return <svg viewBox={category?'0 0 320 240':'0 0 600 340'} fill="none" aria-hidden="true" focusable="false">
  <ArtworkDefs id={id}/>
  {category?<><ellipse cx="164" cy="220" rx="133" ry="11" fill="#614735" opacity=".13"/><g filter={'url(#'+id+'shadow)'}>{category==='reading'?<><g transform="translate(247 36) rotate(5)"><LeafSprig/></g><ReadingMotif id={id}/></>:category==='music'?<MusicMotif id={id}/>:<ScreenMotif id={id}/>}</g><path d="m28 44 4 12 12 4-12 4-4 12-4-12-12-4 12-4Zm253-16 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#D58E35"/></>:<>
   <circle cx="348" cy="153" r="132" fill={'url(#'+id+'gold)'}/><circle cx="348" cy="153" r="143" stroke="#E6BD69" opacity=".2"/>
   <g transform="translate(45 120) rotate(-15)"><LeafSprig/></g><g transform="translate(541 122) rotate(11)"><LeafSprig/></g>
   <g filter={'url(#'+id+'shadow)'}><g transform="translate(157 -2) scale(.93)"><MusicMotif id={id} headphones={false}/></g><g transform="translate(303 24) scale(.85)"><ScreenMotif id={id}/></g><g transform="translate(86 91) scale(1.06)"><ReadingMotif id={id}/></g></g>
   <g fill="#F9D17B"><path d="m128 49 5 14 14 5-14 5-5 14-5-14-14-5 14-5Zm414-10 4 10 10 4-10 4-4 10-4-10-10-4 10-4Zm-32 237 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z"/><circle cx="80" cy="238" r="2"/><circle cx="475" cy="23" r="2"/></g>
  </>}
 </svg>
}
