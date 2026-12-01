import {Link} from 'react-router'
import {useRef,useState} from 'react'
import {institutionalApi,type ReviewPost} from '../../local-access/api'
import s from '../admin.module.css'

export function GalleryAlbumList({albums,onSaved,onFailure}:{albums:ReviewPost[];onSaved:()=>Promise<void>;onFailure:(error:unknown)=>void}){
 const [busy,setBusy]=useState(false),[confirm,setConfirm]=useState<string|null>(null)
 const writing=useRef(false)
 const save=async(album:ReviewPost,withdraw=false)=>{
  if(writing.current)return
  writing.current=true;setBusy(true)
  try{
   if(withdraw)await institutionalApi.update(album,true,'Álbum retirado desde Galería')
   else await institutionalApi.setFeedVisibility(album,!album.feedVisible)
   setConfirm(null);await onSaved()
  }catch(error){await onSaved();onFailure(error)}
  finally{writing.current=false;setBusy(false)}
 }
 if(!albums.length)return null
 return <section className={s.card} aria-label="Álbumes de CAI"><h2>Álbumes</h2><ul className={s.albumCards}>{albums.map(album=><li key={album.id}>
  {album.photos?.[0]&&<img className={s.albumCover} src={album.photos[0].imagePath} alt={album.photos[0].alt} loading="lazy"/>}<div><strong>{album.title}</strong><span>{album.photos?.length??0} fotos · {album.feedVisible?'Compartido en Inicio':'Solo en Galería'}</span></div>
  <Link to={'/admin/contenido?tipo=galeria&album='+album.id}>Ver sus fotos →</Link><div className={s['head-actions']}>{confirm===album.id?<><p>Se quitará de Galería y de Inicio. Las fotos y el historial se conservan.</p><button className={s.btn} type="button" disabled={busy} onClick={()=>setConfirm(null)}>Cancelar</button><button className={`${s.btn} ${s['btn--reject']}`} type="button" disabled={busy} onClick={()=>{void save(album,true)}}>Confirmar retirada del álbum</button></>:<><button className={s.btn} type="button" disabled={busy||!album.photos?.length} onClick={()=>{void save(album)}}>{album.feedVisible?'Quitar de Inicio':'Publicar en Inicio'}</button><button className={`${s.btn} ${s['btn--ghost']}`} type="button" disabled={busy} onClick={()=>setConfirm(album.id)}>Quitar álbum</button></>}</div>
 </li>)}</ul></section>
}
