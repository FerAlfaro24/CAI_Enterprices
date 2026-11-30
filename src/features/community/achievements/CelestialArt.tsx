import {useId} from 'react'

/** Arte decorativo propio. El cielo no representa datos ni puntos del alumno. */
export function CelestialLandscape({telescope=false}:{telescope?:boolean}) {
  const id=useId()
  return <svg viewBox="0 0 1100 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id+'-sky'} x2="0" y2="1"><stop stopColor="#715887"/><stop offset=".63" stopColor="#AD8BA9"/><stop offset="1" stopColor="#E6BAB3"/></linearGradient>
      <linearGradient id={id+'-cloud'} x2="0" y2="1"><stop stopColor="#F5D9CE"/><stop offset="1" stopColor="#C6A2BF"/></linearGradient>
      <radialGradient id={id+'-glow'}><stop stopColor="#FFE3A1" stopOpacity=".65"/><stop offset="1" stopColor="#FFE3A1" stopOpacity="0"/></radialGradient>
    </defs>
    <path fill={'url(#'+id+'-sky)'} d="M0 0h1100v440H0z"/>
    <ellipse cx="550" cy="325" rx="600" ry="180" fill={'url(#'+id+'-glow)'}/>
    <g fill="#FFF0DC" opacity=".6">
      {[[80,76],[140,197],[210,44],[265,160],[340,105],[400,34],[468,203],[520,73],[590,160],[650,33],[700,115],[780,70],[840,152],[920,48],[970,206],[1040,93],[1020,310],[71,287]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3===0?2:1.2}/>)}
    </g>
    <g fill="#F7D281">
      {[[185,105],[365,220],[565,45],[735,200],[890,90],[1000,160]].map(([x,y],i)=><path key={i} transform={`translate(${x} ${y}) scale(${i%2?.7:1})`} d="m0-13 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/>)}
    </g>
    <path d="M790 55 849 26 912 46 951 102 880 139 816 118Z" stroke="#F4D18A" strokeWidth="1.5" fill="none" opacity=".75"/>
    <g fill="#FFE7A3">{[[790,55],[849,26],[912,46],[951,102],[880,139],[816,118]].map(([x,y],i)=><path key={i} transform={`translate(${x} ${y})`} d="m0-5 1.5 3.5L5 0 1.5 1.5 0 5-1.5 1.5-5 0-1.5-1.5Z"/>)}</g>
    <g fill={'url(#'+id+'-cloud)'}>
      <path d="M0 189c22-30 52-26 70-6 4-53 75-61 94-17 29-29 78-10 77 24 27-7 50 10 55 27H0Z" opacity=".42"/>
      <path d="M850 205c12-34 55-40 77-15 10-45 68-51 91-9 28-13 62 0 65 28 11-9 17-9 17-9v38H850Z" opacity=".6"/>
      <path d="M0 344c28-29 60-19 69 3 13-44 75-48 93-6 33-18 72 4 71 35 29-8 48 11 51 29H0Z"/>
      <path d="M804 397c4-27 31-39 54-21 2-39 51-54 78-23 21-37 72-30 79 6 32-11 57 8 55 32 18-7 30 0 30 0v49H804Z"/>
    </g>
    <path d="m0 421 110-49 130 33 125-42 150 47 124-61 153 56 121-30 187 49v16H0Z" fill="#8C7295" opacity=".6"/>
    <path d="m0 438 180-26 139 19 178-28 166 31 140-26 131 26 166-18v24H0Z" fill="#665375" opacity=".65"/>
    {telescope&&<g strokeLinejoin="round">
      <g stroke="#664037" strokeWidth="8" strokeLinecap="round"><path d="m829 243-40 155m43-155 64 154m-64-150 8 150"/><path d="m800 344 80 0" strokeWidth="4"/></g>
      <path d="M820 234h30v20h-30z" fill="#E7B35C" stroke="#765047" strokeWidth="3"/>
      <g transform="rotate(-23 835 192)">
        <path d="M720 170h168v48H720Z" fill="#F2D391" stroke="#805445" strokeWidth="3"/>
        <path d="M750 172h26v44h-26M843 172h22v44h-22" fill="#D89157"/>
        <path d="M711 177h18v33h-18Z" fill="#8B6170" stroke="#694954" strokeWidth="3"/>
        <path d="M875 158h51v70h-51Z" fill="#E5AE68" stroke="#805445" strokeWidth="3"/>
        <ellipse cx="926" cy="193" rx="14" ry="35" fill="#8C6078" stroke="#F1C987" strokeWidth="5"/>
        <ellipse cx="928" cy="193" rx="7" ry="26" fill="#5E4A75"/>
        <path d="M785 178h50" stroke="#FFF0C4" strokeWidth="5" strokeLinecap="round"/>
      </g>
      <g stroke="#856044" strokeWidth="3"><path d="M605 357h163v35H605Z" fill="#E5B360"/><path d="M612 365h151v19H612Z" fill="#F9E5BD"/><path d="M616 371h135m-135 6h132" strokeWidth="1"/><path d="M620 321h132v35H620Z" fill="#98738F"/><path d="M635 327h100v23H635Z" fill="#B99BB4"/></g>
      <path d="m694 328 3 8 9 1-7 5 2 8-7-5-7 5 2-8-7-5 9-1Z" fill="#F5D493"/>
      <g fill="#79627C"><path d="M975 417c-30-58-44-99-10-120 25 31 23 62 10 120"/><path d="M982 399c6-51 24-81 53-66-1 27-22 52-53 66"/><path d="M972 416c-50-17-71-38-62-61 30 0 51 25 62 61"/></g>
    </g>}
  </svg>
}

export function ConstellationGlyph({index=0}:{index?:number}) {
  const paths=['20,60 48,15 80,60 20,60','20,65 38,35 75,20 83,62 20,65','18,32 52,14 83,35 70,72 35,78 18,32','18,35 34,14 67,14 85,42 67,78 30,75 18,35']
  const points=paths[index%paths.length]!.split(' ').slice(0,-1)
  return <svg viewBox="0 0 100 90" aria-hidden="true" focusable="false"><polyline points={paths[index%paths.length]} fill="none" stroke="currentColor" strokeWidth="1.5"/>{points.map((point,i)=>{const [x,y]=point.split(',');return <path key={i} transform={`translate(${x} ${y})`} fill="currentColor" d="m0-6 1.7 4.3L6 0 1.7 1.7 0 6-1.7 1.7-6 0-1.7-1.7Z"/>})}</svg>
}
