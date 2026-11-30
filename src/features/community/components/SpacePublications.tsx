import { useState } from 'react'
import { Grid2X2, List, MessageCircle, Sparkles } from 'lucide-react'
import type { PublishedPost } from '../../../../server/contracts'
import { useCommunity } from '../context'
import { useCommunityDialogs } from '../dialogContext'
import { feedPost } from '../connection'
import { ConnectedPostCard } from '../home/ConnectedPostCard'
import { BadgeArtwork } from '../achievements/BadgeArtwork'
import s from './personalSpace.module.css'

export function SpacePublications({posts,preview,onClose}:{posts:PublishedPost[];preview:boolean;onClose:()=>void}) {
  const {state}=useCommunity(),{setDetail}=useCommunityDialogs()
  const [mode,setMode]=useState<'mosaic'|'feed'>('mosaic'),[filter,setFilter]=useState<'all'|'learning'|'badges'|'photos'>('all')
  const visible=posts.filter(post=>filter==='all'||(filter==='learning'&&!!post.learningCard)||(filter==='badges'&&!!post.recognition)||(filter==='photos'&&!!post.photos?.length))
  const shown=preview?visible.slice(0,3):visible
  return <div className={s.publicationBrowser}>
    {!preview&&<div className={s.postToolbar}><div className={s.collectionChips} role="group" aria-label="Filtrar publicaciones del espacio">{([['all','Todas'],['learning','Logros'],['badges','Insignias'],['photos','Fotos']] as const).map(([key,label])=><button type="button" key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label}</button>)}</div><div className={s.viewModes} role="group" aria-label="Vista de publicaciones"><button type="button" aria-pressed={mode==='mosaic'} onClick={()=>setMode('mosaic')}><Grid2X2 size={17} aria-hidden="true"/>Mosaico</button><button type="button" aria-pressed={mode==='feed'} onClick={()=>setMode('feed')}><List size={18} aria-hidden="true"/>Feed</button></div></div>}
    <div className={!preview&&mode==='feed'?s.profileFeed:s.postMosaic}>
      {shown.map(post=>{
        const current=state.posts.find(item=>item.id===post.id)??feedPost(post)
        if(!preview&&mode==='feed')return <ConnectedPostCard key={post.id} post={current}/>
        const cover=post.photos?.[0],category=post.learningCard?.category
        return <button key={post.id} type="button" className={s.mosaicCard} data-category={category??(post.recognition?'badge':cover?'photo':'story')} onClick={()=>{onClose();setDetail({postId:post.id,comments:false})}} aria-label={'Abrir publicación: '+post.title}>
          <span className={s.mosaicArt}>{cover?<img src={cover.imagePath} alt="" loading="lazy"/>:post.recognition?<BadgeArtwork badgeId={post.recognition.badgeId} symbol=""/>:<Sparkles size={46} strokeWidth={1.2}/>}<span className={s.mosaicType}>{post.recognition?'Insignia':category==='reading'?'Lectura':category==='music'?'Música':category==='screen'?'Cine y series':cover?'Momento':'Historia'}</span></span>
          <span className={s.mosaicCopy}><strong>{post.title}</strong><span>{post.learningCard?.practice??post.body}</span><small><MessageCircle size={14} aria-hidden="true"/>{current.commentCount??0} comentarios <b>Ver historia ↗</b></small></span>
        </button>
      })}
    </div>
    {!shown.length&&<div className={s.softEmpty}><Sparkles size={26} aria-hidden="true"/><p>{filter==='all'?'Las historias compartidas tendrán su lugar aquí.':'Todavía no hay publicaciones de este tipo en esta selección.'}</p></div>}
  </div>
}
