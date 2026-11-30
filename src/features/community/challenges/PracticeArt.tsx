import {useId} from 'react'

/** Paisaje decorativo original: no representa puntuaciones ni niveles. */
export function PracticeSummitArt(){
 const id=useId()
 return <svg viewBox="0 0 600 320" fill="none" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={id+'sun'} x1="432" y1="69" x2="461" y2="257" gradientUnits="userSpaceOnUse"><stop stopColor="#FFD260"/><stop offset="1" stopColor="#F39A27"/></linearGradient>
   <linearGradient id={id+'mountain'} x1="279" y1="107" x2="432" y2="303" gradientUnits="userSpaceOnUse"><stop stopColor="#9AB65D"/><stop offset="1" stopColor="#346C38"/></linearGradient>
   <linearGradient id={id+'front'} x1="393" y1="202" x2="523" y2="320" gradientUnits="userSpaceOnUse"><stop stopColor="#1D6A43"/><stop offset="1" stopColor="#104A34"/></linearGradient>
  </defs>
  <circle cx="431" cy="164" r="105" fill="#FFF3C9" opacity=".09"/>
  <circle cx="431" cy="164" r="79" fill={'url(#'+id+'sun)'}/>
  <path d="M0 251C76 208 94 284 171 230c66-47 100-19 156-21 90-5 139-82 273-19v130H0Z" fill="#62965B"/>
  <path d="M0 270c58-60 126 0 181-31 92-53 115 10 191-13 88-28 135-60 228-11v105H0Z" fill="#3C7C50"/>
  <path d="m133 318 124-154 51 29 66-115 65 68 36-14 125 186Z" fill={'url(#'+id+'mountain)'}/>
  <path d="m374 78 65 68 36-14 125 186H372l29-116-38-63Z" fill="#507C3D"/>
  <path d="m327 159 47-81 65 68-34-11-24-27-10 31-12-11Z" fill="#FFF0CB"/>
  <path d="m374 78 31 57-24-27-10 31-12-11Z" fill="#E0DDB8"/>
  <path d="M269 320c48-42 150-47 155-72 4-19-105-23-97-45 6-18 76-19 71-35-2-8-22-19-28-29" stroke="#F7D58B" strokeWidth="14" strokeLinecap="round"/>
  <path d="M374 80V19" stroke="#FFF3D1" strokeWidth="5" strokeLinecap="round"/>
  <path d="M377 21c27-19 46 18 81 3-8 31-51 12-81 20Z" fill="#F16A31"/>
  <path d="M377 21c27-19 46 18 81 3-17 9-38 3-55 0-8-2-17-3-26 0Z" fill="#FF9B54"/>
  <g fill="#FFF3D4"><path d="M479 79c-2-12 10-21 22-16 5-24 37-27 49-4 18-3 29 7 31 20Z"/></g>
  <path d="M0 291c68-25 102-2 165-8 71-7 104-47 170-40 99 11 133 45 265 22v55H0Z" fill={'url(#'+id+'front)'}/>
  <g fill="#134F38">{[[69,264,1],[109,284,.65],[182,275,.85],[472,260,.8],[515,269,1.1],[560,250,.9]].map(([x,y,scale],i)=><path key={i} transform={`translate(${x} ${y}) scale(${scale})`} d="M0-51-17-20h10L-23 0h46L7-20h10ZM-2 0h4v14h-4Z"/>)}</g>
  <g fill="#F79721"><ellipse cx="195" cy="301" rx="10" ry="34" transform="rotate(-44 195 301)"/><ellipse cx="216" cy="291" rx="9" ry="34" transform="rotate(-14 216 291)"/><ellipse cx="235" cy="304" rx="9" ry="28" transform="rotate(38 235 304)"/><ellipse cx="559" cy="298" rx="10" ry="38" transform="rotate(-32 559 298)"/><ellipse cx="579" cy="294" rx="9" ry="35" transform="rotate(10 579 294)"/></g>
  <g fill="#A0AD4C"><ellipse cx="37" cy="303" rx="8" ry="24" transform="rotate(-39 37 303)"/><ellipse cx="51" cy="309" rx="8" ry="27" transform="rotate(28 51 309)"/><ellipse cx="527" cy="312" rx="7" ry="23" transform="rotate(-55 527 312)"/></g>
  <g stroke="#FFD464" strokeWidth="5" strokeLinecap="round"><path d="m262 61-10-21m30 17-2-27m-34 46-18-8m239-25 9-17m6 35 20-8"/></g>
 </svg>
}

export function PracticeMedalArt(){return <svg viewBox="0 0 150 140" fill="none" aria-hidden="true" focusable="false"><path d="m60 91-18 42 25-9 12 12 10-41m6-3 19 36-21-5-8 14-17-42" fill="#EB8B21"/><path d="m75 7 13 7 15-1 8 13 13 8 1 15 8 13-6 14 1 15-13 9-7 13-16 1-13 8-14-7-15 1-9-13-13-8-1-15-8-13 7-14-1-15 13-9 7-13 16-1Z" fill="#4F883A"/><path d="m75 16 12 6 13-1 7 12 12 7 1 14 7 11-6 13 1 13-12 8-6 12-14 1-12 7-12-6-13 1-8-12-12-7-1-14-7-11 6-13-1-13 12-8 6-12 14-1Z" fill="#77A646"/><circle cx="75" cy="67" r="37" fill="#FFCC57" stroke="#FFF1BC" strokeWidth="4"/><circle cx="75" cy="67" r="30" stroke="#E7A737" strokeWidth="2"/><path d="m57 66 12 12 25-26" stroke="#205A2E" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/><path d="m17 22-8-10m11 24-14-3m121-13 8-10" stroke="#F39723" strokeWidth="4" strokeLinecap="round"/></svg>}

export function PracticeBackpackArt(){return <svg viewBox="0 0 150 190" fill="none" aria-hidden="true" focusable="false"><ellipse cx="78" cy="174" rx="67" ry="9" fill="var(--orange-soft)"/><path d="M50 49c-14 6-24 34-22 77M112 54c24 0 34 25 31 68" stroke="var(--brand-hover)" strokeWidth="10"/><path d="M64 35c0-30 39-30 39 0" stroke="var(--ink)" strokeWidth="8"/><path d="M38 61c0-23 17-36 45-36s45 14 45 36v102H38Z" fill="var(--brand-strong)"/><path d="M40 67c0-16 17-28 41-28s37 11 37 28v96H40Z" fill="var(--brand)"/><path d="M52 111h57v50H52Z" fill="var(--sun)"/><path d="M54 121h54" stroke="var(--orange-strong)" strokeWidth="4" strokeLinecap="round"/><path d="M96 125v9" stroke="var(--ink)" strokeWidth="3"/><path d="M66 60h28v22H66Z" fill="var(--field)"/><path d="m67 61 12 12 14-12" stroke="var(--orange)" strokeWidth="2"/><rect x="16" y="153" width="61" height="22" rx="5" fill="var(--lilac)"/><path d="M24 158h49v11H24" fill="var(--field)"/><path d="m13 91-9-5m18-12-6-10" stroke="var(--orange)" strokeWidth="4" strokeLinecap="round"/></svg>}
