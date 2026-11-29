import {useEffect,useId,useMemo,useState} from 'react'
import {ArrowLeft,ArrowRight,Images,Megaphone,Pause,Play,Sparkles} from 'lucide-react'
import {useReducedMotionPreference} from '../useReducedMotionPreference'
import {useCommunity} from '../context'
import {useCommunityDialogs} from '../dialogContext'
import {communityHighlights} from './highlights'
import {communityDay,dailyGallery} from '../../../../shared/daily-gallery'
import s from './notice-hero.module.css'

export function ConnectedHomeHero(){
  const {state,dispatch,connection}=useCommunity(),{setDetail}=useCommunityDialogs()
  const reduced=useReducedMotionPreference(),id=useId()
  const [now,setNow]=useState(()=>new Date()),[selected,setSelected]=useState('')
  const [paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[hidden,setHidden]=useState(document.hidden)
  const day=communityDay(now)
  useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),30_000);return()=>clearInterval(timer)},[])
  const slides=useMemo(()=>communityHighlights(state.posts,now.getTime()),[state.posts,now])
  const photos=useMemo(()=>dailyGallery(connection?.gallery??[],day),[connection?.gallery,day])
  const index=Math.max(0,slides.findIndex(slide=>slide.id===selected)),slide=slides[index]
  const rotating=slides.length>1&&!paused&&!hovered&&!focused&&!hidden&&!reduced
  const slideIds=slides.map(item=>item.id).join(',')
  useEffect(()=>{const change=()=>{setHidden(document.hidden);setNow(new Date())};document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change)},[])
  useEffect(()=>{
    if(!rotating)return
    const ids=slideIds.split(',')
    const timer=setInterval(()=>setSelected(current=>ids[(Math.max(0,ids.indexOf(current))+1)%ids.length]!),6000)
    return()=>clearInterval(timer)
  },[rotating,slideIds])
  const move=(direction:number)=>{setPaused(true);setSelected(slides[(index+direction+slides.length)%slides.length]!.id)}
  return <section className={s.hero} aria-labelledby="community-title" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}>
    <div className={s.copy}>
      <span className={s.eyebrow}><Megaphone size={17} aria-hidden="true"/> AVISOS DE CAI <span>Hola, {connection?.user.displayName??'comunidad'}</span></span>
      <div className={s.message} id={id} role="region" aria-roledescription={slide?'diapositiva':undefined} aria-label={slide?`Aviso ${index+1} de ${slides.length}`:'Bienvenida de CAI'} aria-live={rotating?'off':'polite'} aria-atomic="true">
        <h1 id="community-title" tabIndex={-1}>{slide?.title??<>Un lugar para aprender.<br/><em>Mil historias para compartir.</em></>}</h1>
        <p>{slide?.description??'Descubre los momentos que vivimos en CAI, conoce a tus compañeros y sigue construyendo tu propia historia.'}</p>
        {slide&&<button type="button" className={s.read} onClick={()=>setDetail({postId:slide.postId,comments:false})}>Leer aviso completo <ArrowRight size={16} aria-hidden="true"/></button>}
      </div>
      <div className={s.actions}>
        {slides.length>0&&<div className={s.controls} role="group" aria-label="Controles de avisos de CAI"><button type="button" aria-label="Aviso anterior" aria-controls={id} disabled={slides.length<2} onClick={()=>move(-1)}><ArrowLeft size={18}/></button><span>{index+1} / {slides.length}</span><button type="button" aria-label="Siguiente aviso" aria-controls={id} disabled={slides.length<2} onClick={()=>move(1)}><ArrowRight size={18}/></button>{slides.length>1&&<button type="button" aria-label={paused||reduced?'Activar avance automático':'Pausar avance automático'} aria-pressed={!paused&&!reduced} disabled={reduced} onClick={()=>setPaused(value=>!value)}>{paused||reduced?<Play size={16}/>:<Pause size={16}/>}</button>}</div>}
        <button type="button" className={s.galleryLink} onClick={()=>dispatch({type:'section',section:'gallery'})}><Images size={18} aria-hidden="true"/> Ir a la Galería <ArrowRight size={17} aria-hidden="true"/></button>
      </div>
    </div>
    <div className={s.visual} aria-label="La selección de fotos de hoy" data-daily-gallery={day} data-count={photos.length}>
      {photos.length>0?<><span className={s.sticker} aria-hidden="true"><Sparkles size={20}/> ESTO ES CAI</span><div className={s.photos}>{photos.map((photo,index)=><button className={s.photo} key={photo.id} type="button" onClick={()=>dispatch({type:'section',section:'gallery'})} aria-label={`Ver en Galería: ${photo.alt}`} data-daily-photo={photo.id}><img src={photo.imagePath} alt={photo.alt} fetchPriority={index===0?'high':'auto'} onError={event=>{event.currentTarget.style.visibility='hidden'}}/></button>)}</div><span className={s.caption}>Nuestra comunidad, en las fotos de hoy <span aria-hidden="true">✦</span></span></>:<div className={s.noPhotos}><Images size={56} strokeWidth={1.1} aria-hidden="true"/><strong>Los recuerdos<br/>empiezan aquí.</strong><span>Pronto habrá fotos de CAI para compartir.</span></div>}
    </div>
  </section>
}
