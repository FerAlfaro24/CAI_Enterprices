import { useState, type SyntheticEvent } from 'react'
import s from './personalSpace.module.css'

/** Reconoce las bandas neutras de las portadas históricas de muestra; solo cambia su presentación. */
export function ProfileCover({src,alias}:{src:string;alias:string}) {
  const [matte,setMatte]=useState<{src:string;left:number;fraction:number;ratio:number}|null>(null)
  const active=matte?.src===src?matte:null
  const inspect=(event:SyntheticEvent<HTMLImageElement>)=>{
    const image=event.currentTarget
    if(image.naturalWidth/image.naturalHeight<2.4)return
    try {
      const canvas=document.createElement('canvas');canvas.width=320;canvas.height=120
      const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return
      ctx.drawImage(image,0,0,320,120)
      const pixels=ctx.getImageData(0,0,320,120).data,at=(x:number,y:number)=>4*(y*320+x),base=at(1,60)
      const neutral=(x:number)=>[12,30,60,90,108].every(y=>[0,1,2].every(c=>Math.abs(pixels[at(x,y)+c]!-pixels[base+c]!)<14))
      if(!neutral(1)||!neutral(318))return
      let left=0,right=319
      while(left<150&&neutral(left))left++
      while(right>170&&neutral(right))right--
      if(left<30||319-right<30||Math.abs(left-(319-right))>14||right-left<65)return
      const fraction=(right-left+1)/320
      setMatte({src,left:left/320,fraction,ratio:image.naturalWidth*fraction/image.naturalHeight})
    } catch { /* Un archivo no analizable conserva la portada normal. */ }
  }
  const cropped=active?{width:`${100/active.fraction}%`,left:`${-active.left*100/active.fraction}%`}:undefined
  return active?<><div className={s.coverAtmosphere} aria-hidden="true"><img src={src} alt="" style={cropped}/></div><div className={s.coverFocus} style={{aspectRatio:active.ratio}}><img src={src} alt={'Portada de '+alias} style={cropped}/></div></>:<img className={s.coverImage} src={src} alt={'Portada de '+alias} onLoad={inspect}/>
}
