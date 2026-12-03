import {useState} from 'react'
import {ArrowRight, CalendarDays, Image, Images, LayoutGrid, ShieldCheck, Sparkles} from 'lucide-react'
import type {GalleryItem} from '../../local-access/api'
import {privateAlbums,type Album} from './albums'
import {GalleryImage} from './GalleryImage'
import {OfficialAlbumViewer} from './OfficialAlbumViewer'
import {useCommunityDialogs} from '../dialogContext'
import s from './official-gallery.module.css'

const filters=[['all','Todo',LayoutGrid],['albums','Álbumes',Images],['photos','Fotos sueltas',Image]] as const
type Filter=typeof filters[number][0]
const date=(value:string)=>new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Mexico_City'}).format(new Date(value))

export function OfficialGallery({images}:{images:readonly GalleryItem[]}){
 const [sort,setSort]=useState('recent'),[filter,setFilter]=useState<Filter>('all'),[open,setOpen]=useState<string|null>(null)
 const {setDetail}=useCommunityDialogs()
 const moments=privateAlbums(images).sort((a,b)=>(sort==='recent'?-1:1)*(Date.parse(a.createdAt)-Date.parse(b.createdAt))||a.id.localeCompare(b.id))
 const selected=moments.find(x=>x.id===open),albums=moments.filter(x=>!x.standalone),photos=moments.filter(x=>x.standalone)
 const hero=[...moments].sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)||a.id.localeCompare(b.id)).slice(0,3)
 const visibleAlbums=filter==='all'?albums.slice(0,6):albums,visiblePhotos=filter==='all'?photos.slice(0,8):photos
 const show=(album:Album)=>setOpen(album.id)
 const empty=!moments.length||(filter==='albums'&&!albums.length)||(filter==='photos'&&!photos.length)
 return <section className={s.gallery} aria-labelledby="community-title">
  <header className={s.hero}>
   <div className={s.heroCopy}><p className={s.eyebrow}><Images size={19} aria-hidden="true"/> EL ÁLBUM DE NUESTRA COMUNIDAD</p><h1 id="community-title" tabIndex={-1}>Recuerdos de <em>CAI</em></h1><p className={s.heroLead}>Momentos que vale la pena volver a mirar.</p><span className={s.heroUnderline} aria-hidden="true"/></div>
   {hero.length>0?<div className={s.collage} aria-label="Un vistazo a nuestros recuerdos">{hero.map((album,i)=><button type="button" className={s.polaroid} data-tone={i} key={album.id} aria-label={`Abrir recuerdo: ${album.title}`} onClick={()=>show(album)}><span className={s.tape} aria-hidden="true"/><span className={s.heroPhoto}><GalleryImage key={album.cover.src} photo={album.cover} eager/></span><span className={s.polaroidLabel}>{album.title}</span></button>)}<Sparkles className={s.heroSpark} size={30} aria-hidden="true"/></div>:<div className={s.heroEmpty} aria-hidden="true"><Images size={110} strokeWidth={1}/><Sparkles size={30}/></div>}
  </header>
  <div className={s.toolbar}><div className={s.filters} role="group" aria-label="Filtrar galería">{filters.map(([value,label,Icon])=><button key={value} type="button" aria-pressed={filter===value} onClick={()=>setFilter(value)}><Icon size={18} aria-hidden="true"/>{label}</button>)}</div>{moments.length>1&&<label className={s.sort}>Ordenar<select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Más recientes</option><option value="oldest">Más antiguos</option></select></label>}</div>
  <p className={s.private}><ShieldCheck size={14} aria-hidden="true"/> Solo ves las fotografías que coordinación compartió con tu cuenta.</p>
  {empty?<div className={s.empty}><Images size={42} aria-hidden="true"/><h2>{!moments.length?'Nuestros próximos recuerdos empiezan aquí.':filter==='albums'?'Los próximos álbumes de CAI aparecerán aquí.':'Las próximas fotos sueltas aparecerán aquí.'}</h2><p>{!moments.length?'Las fotos y los álbumes que comparta CAI tendrán su lugar en este espacio.':'Mientras tanto, puedes explorar los demás recuerdos de la galería.'}</p>{moments.length>0&&<button type="button" onClick={()=>setFilter('all')}>Ver todos los recuerdos <ArrowRight size={17} aria-hidden="true"/></button>}</div>:<>
   {filter!=='photos'&&albums.length>0&&<section className={s.collection} aria-labelledby="gallery-albums-title"><header className={s.sectionHeading}><h2 id="gallery-albums-title"><Images size={29} aria-hidden="true"/> Álbumes de CAI <Sparkles size={20} aria-hidden="true"/></h2>{filter==='all'&&albums.length>6&&<button type="button" onClick={()=>setFilter('albums')}>Ver todos los álbumes <ArrowRight size={17} aria-hidden="true"/></button>}</header>
    <div className={s.albumsGrid} aria-label="Álbumes de CAI">{visibleAlbums.map((album,i)=><button type="button" className={s.albumCard} data-tone={i%3} key={album.id} onClick={()=>show(album)} aria-label={`Abrir álbum: ${album.title}, ${album.photos.length} ${album.photos.length===1?'foto':'fotos'}`}>
     <span className={s.albumSpine} aria-hidden="true"/><span className={s.albumVisual}><GalleryImage key={album.cover.src} photo={album.cover}/><span className={s.badge}><Images size={15} aria-hidden="true"/> Álbum · {album.photos.length} {album.photos.length===1?'foto':'fotos'}</span>{album.photos.length>1&&<span className={s.previews} aria-hidden="true">{album.photos.slice(1,3).map(photo=><span key={photo.id}><GalleryImage photo={{...photo,alt:''}}/></span>)}</span>}</span>
     <span className={s.albumCopy}><strong>{album.title}</strong><span className={s.albumFooter}><span className={s.date}><CalendarDays size={15} aria-hidden="true"/><time dateTime={album.createdAt} aria-label={'Añadido el '+date(album.createdAt)}>{date(album.createdAt)}</time></span><span className={s.albumAction}>Ver álbum <ArrowRight size={16} aria-hidden="true"/></span></span></span>
    </button>)}</div>
   </section>}
   {filter!=='albums'&&photos.length>0&&<section className={s.collection} aria-labelledby="gallery-photos-title"><header className={s.sectionHeading}><h2 id="gallery-photos-title"><Image size={29} aria-hidden="true"/> Fotos sueltas <Sparkles size={20} aria-hidden="true"/></h2>{filter==='all'&&photos.length>8&&<button type="button" onClick={()=>setFilter('photos')}>Ver todas las fotos <ArrowRight size={17} aria-hidden="true"/></button>}</header><p className={s.sectionHint}>Pequeños momentos que también merecen un lugar.</p>
    <div className={s.photoGrid} data-count={Math.min(visiblePhotos.length,3)} aria-label="Fotos sueltas de CAI">{visiblePhotos.map(album=><button type="button" className={s.photoCard} key={album.id} onClick={()=>show(album)} aria-label={'Ver foto: '+album.title}><GalleryImage key={album.cover.src} photo={album.cover}/><span className={s.photoCaption}><strong>{album.title}</strong><ArrowRight size={19} aria-hidden="true"/></span></button>)}</div>
   </section>}
  </>}
  <p className={s.note}><ShieldCheck size={15} aria-hidden="true"/> Fotografías seleccionadas y compartidas por coordinación.</p>
  {selected&&<OfficialAlbumViewer key={selected.id} album={selected} onClose={()=>setOpen(null)} onPost={comments=>{setOpen(null);setDetail({postId:selected.postId,comments})}}/>}
 </section>
}
