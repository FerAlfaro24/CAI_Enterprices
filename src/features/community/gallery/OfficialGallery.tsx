import {useState} from 'react'
import type {GalleryItem} from '../../local-access/api'
import {privateAlbums,type Album} from './albums'
import {GalleryImage} from './GalleryImage'
import {PhotoViewer} from '../components/PhotoViewer'
import {CommunityIcon} from '../components/ui'
import {useCommunityDialogs} from '../dialogContext'
import s from './official-gallery.module.css'

const date=(value:string)=>new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Mexico_City'}).format(new Date(value))
export function OfficialGallery({images}:{images:readonly GalleryItem[]}){
 const [sort,setSort]=useState('recent'),[open,setOpen]=useState<string|null>(null),[index,setIndex]=useState(0)
 const {setDetail}=useCommunityDialogs()
 const moments=privateAlbums(images).sort((a,b)=>(sort==='recent'?-1:1)*(Date.parse(a.createdAt)-Date.parse(b.createdAt))||a.id.localeCompare(b.id))
 const selected=moments.find(x=>x.id===open)
 const albumCount=moments.filter(x=>!x.standalone).length,photoCount=moments.filter(x=>x.standalone).length
 const show=(album:Album)=>{setIndex(0);setOpen(album.id)}
 return <section className={s.gallery} aria-labelledby="community-title">
  <header className={s.heading}><div><p className={s.eyebrow}>EL ÁLBUM DE NUESTRA COMUNIDAD</p><h1 id="community-title" tabIndex={-1}>Recuerdos de <em>CAI</em></h1><p>Clases, celebraciones y encuentros que vale la pena guardar.</p></div><span className={s.private}><CommunityIcon name="shield" size={16}/> Solo alumnos aprobados</span></header>
  <div className={s.toolbar}><p role="status">{albumCount} {albumCount===1?'álbum':'álbumes'} <span aria-hidden="true">·</span> {photoCount} {photoCount===1?'foto suelta':'fotos sueltas'}</p><label>Ordenar<select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Más recientes</option><option value="oldest">Más antiguos</option></select></label></div>
  {moments.length?<div className={s.grid} aria-label="Fotos y álbumes de CAI">{moments.map(album=><button type="button" className={s.card} key={album.id} onClick={()=>show(album)} aria-label={`${album.standalone?'Ver foto':'Abrir álbum'}: ${album.title}${album.standalone?'':`, ${album.photos.length} fotos`}`}>
   <span className={`${s.visual} ${!album.standalone?s.album:''}`}><GalleryImage photo={album.cover}/>{!album.standalone&&album.photos.length>1&&<span className={s.previews}>{album.photos.slice(1,3).map(photo=><GalleryImage key={photo.id} photo={photo}/>)}</span>}<span className={s.open}><CommunityIcon name="arrow" size={17}/></span>{!album.standalone&&<span className={s.badge}>Álbum · {album.photos.length} fotos</span>}</span>
   <span className={s.caption}><strong>{album.title}</strong><time dateTime={album.createdAt}>{date(album.createdAt)}</time></span>
  </button>)}</div>:<div className={s.empty}><CommunityIcon name="gallery" size={42}/><h2>Nuestros próximos recuerdos empiezan aquí.</h2><p>Las fotos y los álbumes que comparta CAI aparecerán en este espacio.</p></div>}
  <p className={s.note}><CommunityIcon name="gallery" size={16}/> Fotografías seleccionadas y compartidas por coordinación.</p>
  {selected&&<PhotoViewer photos={[...selected.photos]} index={index} onChange={setIndex} title={selected.title} onClose={()=>setOpen(null)} footer={selected.postId.startsWith('PUB-')?<div className={s.viewerFooter}><button type="button" onClick={()=>{setOpen(null);setDetail({postId:selected.postId,comments:true})}}>Ver publicación y comentarios <CommunityIcon name="arrow" size={16}/></button></div>:undefined}/>}
 </section>
}
