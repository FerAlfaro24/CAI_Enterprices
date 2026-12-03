import { useState } from 'react'
import type { Post } from '../types'
import { PhotoViewer } from '../components/PhotoViewer'
import { LearningCard } from './LearningCard'
import s from './collectibles.module.css'

export function LearningPostDetail({ post }: { post: Post }) {
  const [index, setIndex] = useState<number | null>(null)
  if (!post.learningCard) return null
  return <><LearningCard full showTitle={false} card={post.learningCard} cover={post.photos[0]?.src} onOpen={post.photos.length ? () => setIndex(0) : undefined}/>
    {!!post.photos.length && <div className={s.detailPhotos}>{post.photos.map((photo, i) => <button type="button" key={photo.id} onClick={() => setIndex(i)} aria-label={`Ampliar imagen ${i + 1} de ${post.photos.length}: ${photo.alt}`}><img src={photo.src} alt={photo.alt}/><span>{i === 0 ? 'Ampliar portada ↗' : `Imagen ${i + 1} ↗`}</span></button>)}</div>}
    {index !== null && <PhotoViewer photos={post.photos} index={index} onChange={setIndex} onClose={() => setIndex(null)}/>}</>
}
