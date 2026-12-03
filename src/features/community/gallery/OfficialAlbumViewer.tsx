import {useId,useState} from 'react'
import {ArrowUpRight,CalendarDays,ChevronLeft,ChevronRight,Image,Images,Maximize2,MessageCircle,Sparkles,X} from 'lucide-react'
import type {Album} from './albums'
import {GalleryImage} from './GalleryImage'
import {useCommunityDialog} from '../useCommunityDialog'
import {PhotoViewer} from '../components/PhotoViewer'
import s from './official-gallery.module.css'

/** Solo utiliza las imágenes y el vínculo autorizados de la proyección editorial existente. */
export function OfficialAlbumViewer({album,onClose,onPost}:{album:Album;onClose:()=>void;onPost:(comments:boolean)=>void}){
 const dialog=useCommunityDialog(),id=useId(),[index,setIndex]=useState(0),[expanded,setExpanded]=useState(false)
 const current=Math.min(index,album.photos.length-1),photo=album.photos[current],hasPost=album.postId.startsWith('PUB-')
 const move=(direction:number)=>setIndex((current+direction+album.photos.length)%album.photos.length)
 if(!photo)return null
 return <dialog ref={dialog} className={s.viewer} aria-labelledby={id} onCancel={event=>{event.preventDefault();event.stopPropagation();onClose()}} onKeyDown={event=>{if(!expanded&&(event.key==='ArrowRight'||event.key==='ArrowLeft')){event.preventDefault();event.stopPropagation();move(event.key==='ArrowRight'?1:-1)}}}>
  <header className={s.viewerTop}><span>UN RECUERDO DE NUESTRA COMUNIDAD</span><button type="button" aria-label="Cerrar recuerdo" onClick={onClose}><X size={23}/></button></header>
  <div className={s.viewerBody}><div className={s.viewerPhotos}>
   <figure className={s.mainFigure}><div className={s.mainFrame}><span className={s.viewerTape} aria-hidden="true"/><button type="button" className={s.mainPhoto} onClick={()=>setExpanded(true)} aria-label={`Ampliar imagen ${current+1} de ${album.photos.length}: ${photo.alt}`}><GalleryImage key={photo.src} photo={photo} eager/></button><button type="button" className={s.expand} aria-label={'Ampliar foto de '+album.title} onClick={()=>setExpanded(true)}><Maximize2 size={16} aria-hidden="true"/> Ampliar</button>
    {album.photos.length>1&&<><button type="button" className={`${s.frameArrow} ${s.previous}`} aria-label="Foto anterior" onClick={()=>move(-1)}><ChevronLeft size={25}/></button><button type="button" className={`${s.frameArrow} ${s.next}`} aria-label="Foto siguiente" onClick={()=>move(1)}><ChevronRight size={25}/></button></>}
   </div>{photo.caption&&photo.caption.trim()!==album.description.trim()&&<figcaption className={s.photoDescription}>{photo.caption}</figcaption>}</figure>
   <div className={s.position} role="status" aria-live="polite" aria-atomic="true"><strong>{current+1} / {album.photos.length}</strong><span>{album.photos.length===1?'Una foto, un recuerdo.':`Imagen ${current+1} de ${album.photos.length}`}</span></div>
   {album.photos.length>1&&<div className={s.thumbnails} role="group" aria-label="Elegir imagen del álbum">{album.photos.map((image,i)=><button type="button" key={image.id} aria-label={`Ver imagen ${i+1} de ${album.photos.length}`} aria-pressed={i===current} onClick={()=>setIndex(i)}><GalleryImage photo={{...image,alt:''}}/></button>)}</div>}
  </div><aside className={s.viewerInfo}><span className={s.viewerBadge}>{album.standalone?<Image size={17} aria-hidden="true"/>:<Images size={17} aria-hidden="true"/>}{album.standalone?'Foto de CAI':`Álbum · ${album.photos.length} ${album.photos.length===1?'foto':'fotos'}`}</span><h2 id={id}>{album.title}</h2><span className={s.titleUnderline} aria-hidden="true"/><p className={s.viewerDate}><CalendarDays size={20} aria-hidden="true"/><span><small>En la galería desde</small><time dateTime={album.createdAt}>{new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Mexico_City'}).format(new Date(album.createdAt))}</time></span></p><p className={s.description}>{album.description}</p>
   {hasPost&&<div className={s.viewerActions}><button type="button" className={s.primary} onClick={()=>onPost(false)}>Ver publicación <ArrowUpRight size={20} aria-hidden="true"/></button><button type="button" onClick={()=>onPost(true)}><MessageCircle size={19} aria-hidden="true"/> Ver comentarios</button></div>}
   <span className={s.viewerArt} aria-hidden="true"><Sparkles size={35}/><Images size={93} strokeWidth={1}/></span>
  </aside></div>
  {expanded&&<PhotoViewer photos={[...album.photos]} index={current} onChange={setIndex} onClose={()=>setExpanded(false)}/>}
 </dialog>
}
