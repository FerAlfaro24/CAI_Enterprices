import { Link,useSearchParams } from 'react-router'
import { GalleryAlbumList } from '../features/admin/components/GalleryAlbumList'
import { useCallback, useEffect, useRef, useState } from 'react'
import { galleryApi, institutionalApi, ApiError, type GalleryReview, type ReviewPost } from '../features/local-access/api'
import { galleryCategories, galleryLimits } from '../../server/contracts'
import { useAdmin } from '../features/admin/state'
import { OfficialPublisher } from '../features/admin/components/OfficialPublisher'
import { GalleryUploader } from '../features/admin/components/GalleryUploader'
import s from '../features/admin/admin.module.css'

export function AdminGalleryPage(){
  const {connection}=useAdmin()
  const [params]=useSearchParams(),albumId=params.get('album')
  const [mode,setMode]=useState<'list'|'photo'|'album'>('list'),[albums,setAlbums]=useState<ReviewPost[]>([])
  const [images,setImages]=useState<GalleryReview[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false)
  const [statusFilter,setStatusFilter]=useState<GalleryReview['status']>('publicada'),[confirmId,setConfirmId]=useState<string|null>(null)
  const generation=useRef(0),writing=useRef(false),onAccessLost=connection?.refresh
  const failure=useCallback((error:unknown)=>{if(error instanceof ApiError&&error.status===401){setImages([]);setConfirmId(null);void onAccessLost?.()}setError(error instanceof Error?error.message:'No pudimos cargar la galería.')},[onAccessLost])
  const refresh=useCallback(()=>{const current=++generation.current;return Promise.all([galleryApi.list(),institutionalApi.list()]).then(([{images},{posts}])=>{if(current===generation.current){setImages(images);setAlbums(posts.filter(post=>post.kind==='album'&&post.showInGallery&&post.status==='publicada'));setError('')}}).catch((error:unknown)=>{if(current===generation.current)failure(error)}).finally(()=>{if(current===generation.current)setLoading(false)})},[failure])
  useEffect(()=>{const sequence=generation;void refresh();return()=>{sequence.current++}},[refresh])
  const withdraw=async(image:GalleryReview)=>{
    if(writing.current)return
    writing.current=true;setBusy(true);setError('')
    try{await galleryApi.withdraw(image);setConfirmId(null);await refresh()}
    catch(error){failure(error);if(error instanceof ApiError&&error.status===409){await refresh();setError(error.message)}}finally{writing.current=false;setBusy(false)}
  }
  const albumPhotos=new Set(albums.flatMap(album=>(album.photos??[]).map(photo=>photo.id)))
  const visibleImages=images.filter(image=>albumId?image.linkedPostId===albumId:!albumPhotos.has(image.id))
  return <>
    <header className={s['page-head']}><div><p className={s.eyebrow}>RECUERDOS DE CAI</p><h1 className={s['page-title']}>Galería</h1><p className={s['page-lead']}>Fotos sueltas y álbumes de nuestra comunidad. Las imágenes de alumnos permanecen en sus publicaciones.</p></div><button type="button" disabled={busy} className={s.btn} onClick={()=>{void refresh()}}>Actualizar galería</button></header>
    <div className={s.tabs} role="group" aria-label="Gestionar galería"><button type="button" className={s.tab} aria-pressed={mode==='list'} onClick={()=>setMode('list')}>Fotos y álbumes</button><button type="button" className={s.tab} aria-pressed={mode==='photo'} onClick={()=>setMode('photo')}>Subir una foto</button><button type="button" className={s.tab} aria-pressed={mode==='album'} onClick={()=>setMode('album')}>Crear álbum</button></div>
    {mode==='album'&&<OfficialPublisher albumMode onAccessLost={()=>{void onAccessLost?.()}} onPublished={refresh}/>}
    {mode==='photo'&&connection?.configuration&&<GalleryUploader groups={connection.configuration.groups} onSaved={refresh} onAccessLost={()=>{void onAccessLost?.()}}/>}
    {mode==='list'&&<>
    {!albumId&&<GalleryAlbumList albums={albums} onSaved={refresh} onFailure={failure}/>}
    </>}
    {mode==='list'&&<section className={`${s.card} ${s['gallery-records']}`} aria-label="Imágenes publicadas y retiradas">
      <h2>{albumId?'Fotos del álbum':'Fotos sueltas'}</h2>{albumId&&<Link to="/admin/contenido?tipo=galeria">← Volver a todos los álbumes y fotos</Link>}<div className={s.toolbar}><div className={s.tabs} role="group" aria-label="Estado de imágenes"><button className={s.tab} type="button" aria-pressed={statusFilter==='publicada'} onClick={()=>setStatusFilter('publicada')}>Publicadas<span>{visibleImages.filter(image=>image.status==='publicada').length}</span></button><button className={s.tab} type="button" aria-pressed={statusFilter==='retirada'} onClick={()=>setStatusFilter('retirada')}>Retiradas<span>{visibleImages.filter(image=>image.status==='retirada').length}</span></button><button className={s.tab} type="button" aria-pressed={statusFilter==='borrador'} onClick={()=>setStatusFilter('borrador')}>Borradores<span>{visibleImages.filter(image=>image.status==='borrador').length}</span></button></div></div>
      <p className={s.footnote}>Almacenamiento local: {(images.reduce((sum,image)=>sum+image.byteSize,0)/1048576).toFixed(1)} de {galleryLimits.totalBytes/1048576} MB. La retirada impide nuevas consultas; se conserva el historial.</p>
      {error&&<p className={s.alert} role="alert">{error}</p>}
      {loading?<p role="status">Cargando imágenes…</p>:<ul className={`${s.queue} ${s['inbox-records']}`} aria-label="Imágenes de administración">{visibleImages.filter(image=>image.status===statusFilter).map(image=><li key={image.id} data-image-id={image.id}><div>{image.status!=='retirada'&&<img className={s['gallery-thumbnail']} src={image.imagePath} alt={image.alt} loading="lazy"/>}<strong>{image.title}</strong>{image.linkedPostId&&<span>Foto vinculada a una publicación</span>}<span>{image.audience==='community'?'Todos los alumnos aprobados':`${image.program} · ${image.group}`}</span><span>{galleryCategories[image.category]} · {image.width} × {image.height} px</span><span>Autorización: {image.authorizationReference}</span></div>{image.status!=='retirada'&&<div className={s['head-actions']}>{confirmId===image.id?<><p>Dejará de estar disponible para sus destinatarios. ¿Confirmas la retirada?</p><button type="button" className={`${s.btn} ${s['btn--ghost']}`} disabled={busy} onClick={()=>setConfirmId(null)}>Cancelar</button><button type="button" className={`${s.btn} ${s['btn--reject']}`} disabled={busy} onClick={()=>{void withdraw(image)}}>Confirmar retirada</button></>:<button type="button" className={`${s.btn} ${s['btn--ghost']}`} disabled={busy} aria-label={`Retirar imagen ${image.title}`} onClick={()=>setConfirmId(image.id)}>Retirar imagen</button>}</div>}</li>)}</ul>}
      {!loading&&!error&&!visibleImages.some(image=>image.status===statusFilter)&&<p className={s.empty}>No hay imágenes con este estado.</p>}
    </section>}
  </>
}
