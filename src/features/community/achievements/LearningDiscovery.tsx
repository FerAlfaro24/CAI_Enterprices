import { useCommunityDialog } from '../useCommunityDialog'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { ArrowUpRight, MoreHorizontal, X } from 'lucide-react'
import type { LearningCategory, LearningRecommendation, SavedLearning, LearningPrefill } from '../../../../server/contracts'
import type { CommunityConnection } from '../connection'
import { learningApi } from '../../local-access/api'
import { useCommunity } from '../context'
import { useCommunityDialogs } from '../dialogContext'
import { ReactionsBar } from '../components/ReactionsBar'
import { MemberLink } from '../components/MemberLink'
import { LearningCard } from './LearningCard'
import { learningActivities } from './learningActivities'
import { LearningEditor } from './LearningEditor'
import s from './collectibles.module.css'
import space from '../components/personalSpace.module.css'
import {LearningArtwork} from './LearningArtwork'
import landing from './learning-landing.module.css'

export function InterestButton({ publicationId }: { publicationId: string }) {
  const [value, setValue] = useState<LearningRecommendation | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), lock = useRef(false)
  useEffect(() => {
    let active = true, sequence = 0
    const load = () => { const version = ++sequence; void learningApi.recommendation(publicationId).then(value => { if (active && sequence === version) { setValue(value); setError('') } }).catch(() => { if (active && sequence === version) setValue(null) }) }
    load(); window.addEventListener('cai-learning-saved', load)
    return () => { active = false; window.removeEventListener('cai-learning-saved', load) }
  }, [publicationId])
  if (!value) return null
  const toggle = async () => {
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    try { await learningApi.interest(publicationId, !value.saved); window.dispatchEvent(new CustomEvent('cai-learning-saved')) }
    catch (error) { setError((error as Error).message) }
    finally { lock.current = false; setBusy(false) }
  }
  return <span><button type="button" className={s.interest} disabled={busy} aria-pressed={value.saved} title={value.saved ? 'Quitar de Mi próxima aventura' : 'Guardar en Mi próxima aventura'} onClick={() => { void toggle() }}>{value.saved ? '✓ Guardado' : '♡ Me interesa'} <span aria-label={`${value.interested} personas interesadas`}>· {value.interested}</span></button>{error && <span className={s.smallError} role="alert">{error}</span>}</span>
}

function usePaged<T>(fetchPage: (cursor?: number) => Promise<{ items: T[]; nextCursor: number | null }>, identity: string) {
  const [items, setItems] = useState<T[]>([]), [cursor, setCursor] = useState<number | null>(null), [loading, setLoading] = useState(true), [error, setError] = useState('')
  const version = useRef(0), lock = useRef(false)
  const load = useCallback(async (before = 0) => {
    if (before && lock.current) return
    const sequence = ++version.current; lock.current = true; setLoading(true); setError('')
    try { const page = await fetchPage(before); if (sequence === version.current) { setItems(old => before ? [...old, ...page.items] : page.items); setCursor(page.nextCursor) } }
    catch (error) { if (sequence === version.current) setError((error as Error).message) }
    finally { if (sequence === version.current) { lock.current = false; setLoading(false) } }
  }, [fetchPage])
  useEffect(() => { const generation = version, locking = lock; const timer = setTimeout(() => { void load() }, 0); const refresh = () => { void load() }; window.addEventListener('cai-learning-saved', refresh); return () => { clearTimeout(timer); generation.current++; locking.current = false; window.removeEventListener('cai-learning-saved', refresh) } }, [load, identity])
  return { items, cursor, loading, error, load }
}

export function LearningLanding({ connection }: { connection: CommunityConnection }) {
  const { dispatch, state } = useCommunity(), { setDetail } = useCommunityDialogs(), [category, setCategory] = useState<LearningCategory | null>(null)
  const page = usePaged(learningApi.discover, connection.user.id)
  const visible = page.items.filter(({post})=>state.posts.some(current=>current.id===post.id&&current.status==='approved'))
  return <div className={`${s.studio} ${landing.landing}`}>
    <section aria-labelledby="learning-start-title"><header className={landing.startHeading}><span className={s.kicker}>TÚ ELIGES CÓMO APRENDER</span><h2 id="learning-start-title">¿Con qué practicaste inglés hoy?</h2><p>Una página, una escena o una canción cuentan. Registra lo que aprendiste; se guarda para ti y compartirlo es opcional.</p></header>
      <div className={landing.routes}>{Object.entries(learningActivities).map(([key, activity]) => {
        return <button type="button" key={key} className={landing.route} data-category={key} aria-label={activity.action} aria-describedby={`learning-route-${key}-hint`} onClick={() => setCategory(key as LearningCategory)}><span className={landing.routeArtwork}><LearningArtwork category={key as LearningCategory}/></span><span className={landing.routeEyebrow}>{activity.title}</span><strong>{activity.label}</strong><span className={landing.routeHint} id={`learning-route-${key}-hint`}>{activity.hint}</span><span className={landing.routeAction}>{activity.action}<ArrowUpRight size={18} aria-hidden="true"/></span></button>
      })}</div>
    </section>
    <header className={`${s.sectionHeading} ${landing.sectionHeading}`}><div><span className={s.kicker}>HISTORIAS QUE ABREN OTRAS HISTORIAS</span><h2>Inspírate con la comunidad.</h2><p>Lo que otros descubrieron puede ser tu próxima aventura.</p></div><button type="button" onClick={() => dispatch({ type: 'section', section: 'space' })}>Mi colección en Mi espacio ↗</button></header>
    {page.loading && <p role="status">Buscando descubrimientos…</p>}
    {!page.loading && !page.error && !visible.length && <div className={s.empty}><strong>Tu próximo descubrimiento empieza aquí.</strong><p>Cuando haya logros compartidos y aprobados por CAI, aparecerán en este espacio. Puedes empezar con una canción, una escena o una página.</p></div>}
    <div className={landing.discoveryGrid}>{visible.map(({ post }) => <article key={post.id} className={`${s.discoveryItem} ${landing.discoveryItem}`}><p className={s.author}>Un descubrimiento de <MemberLink member={connection.resolveMember(post.author.id)}/></p><LearningCard card={post.learningCard!} cover={post.photos?.[0]?.imagePath} discoveryPreview onOpen={() => setDetail({ postId: post.id, comments: false })} /><div className={s.discoveryReactions}><ReactionsBar post={state.posts.find(current=>current.id===post.id)!}/></div><div className={`${s.discoveryFooter} ${landing.discoveryFooter}`}><InterestButton publicationId={post.id} /><button type="button" onClick={() => setDetail({ postId: post.id, comments: true })}>Ver historia ↗</button></div></article>)}</div>
    {page.error && <p className={s.error} role="alert">{page.error} <button type="button" onClick={() => { void page.load() }}>Reintentar</button></p>}{page.cursor && <button type="button" className={s.loadMore} disabled={page.loading} onClick={() => { void page.load(page.cursor!) }}>Descubrir más</button>}
    {category && <LearningEditor category={category} connection={connection} onClose={() => setCategory(null)} />}
  </div>
}

export function NextAdventure({ connection, compact = false }: { connection: CommunityConnection; compact?: boolean }) {
  const page=usePaged<SavedLearning>(learningApi.saved,connection.user.id)
  const [prefill,setPrefill]=useState<LearningPrefill|null>(null),[expanded,setExpanded]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),lock=useRef(false)
  const start=async(id:string)=>{
    if(lock.current)return
    lock.current=true;setBusy(true);setError('')
    try {const value=await learningApi.prefill(id);setExpanded(false);setPrefill(value)}
    catch(error){setError((error as Error).message);void page.load()}
    finally{lock.current=false;setBusy(false)}
  }
  const remove=async(id:string)=>{
    if(lock.current)return
    lock.current=true;setBusy(true);setError('')
    try{await learningApi.interest(id,false);window.dispatchEvent(new CustomEvent('cai-learning-saved'))}
    catch(error){setError((error as Error).message)}
    finally{lock.current=false;setBusy(false)}
  }
  return <section className={compact?space.adventures:s.studio} aria-label="Mi próxima aventura"><header className={compact?space.savedHeading:s.sectionHeading}><div><span className={s.kicker}>GUARDADO PARA DESPUÉS · SOLO TÚ</span><h2>Mi próxima aventura</h2><p>Una lista de pequeños descubrimientos pendientes.</p></div></header>
    {page.loading&&<p role="status">Cargando tus pendientes…</p>}{!page.loading&&!page.error&&!page.items.length&&<div className={space.savedEmpty}><strong>Una lista llena de posibilidades.</strong><p>Toca «Me interesa» en un logro compartido para guardarlo aquí.</p></div>}
    <SavedRows items={compact?page.items.slice(0,3):page.items} busy={busy} onStart={id=>{void start(id)}} onRemove={id=>{void remove(id)}}/>
    {(page.error||error)&&<p role="alert" className={s.error}>{error||page.error}<button type="button" onClick={()=>{void page.load()}}>Actualizar lista</button></p>}
    {compact&&!!page.items.length&&<button type="button" className={space.allSaved} onClick={()=>setExpanded(true)}>Ver todos mis guardados <ArrowUpRight size={16} aria-hidden="true"/></button>}
    {!compact&&page.cursor&&<button type="button" className={s.loadMore} disabled={page.loading} onClick={()=>{void page.load(page.cursor!)}}>Ver más pendientes</button>}
    {expanded&&<SavedAdventureDialog connection={connection} busy={busy} error={error} onStart={id=>{void start(id)}} onRemove={id=>{void remove(id)}} onClose={()=>setExpanded(false)}/>}
    {prefill&&<LearningEditor category={prefill.category} prefill={prefill} connection={connection} onClose={()=>setPrefill(null)}/>}
  </section>
}

function SavedRows({items,busy,onStart,onRemove}:{items:SavedLearning[];busy:boolean;onStart:(id:string)=>void;onRemove:(id:string)=>void}) {
  const {state}=useCommunity()
  return <div className={space.savedList}>{items.map(item=>{
    const post=item.recommendation?.post,available=post?.learningCard&&state.posts.some(current=>current.id===post.id&&current.status==='approved')
    return <article key={item.publicationId} className={space.savedItem}>{available&&post?<><div className={space.savedWork}>{post.photos?.[0]&&<img src={post.photos[0].imagePath} alt="" loading="lazy"/>}<div><strong>{post.learningCard!.title}</strong><small>{post.learningCard!.category==='reading'?'Por leer':post.learningCard!.category==='music'?'Por escuchar':'Por ver'}</small></div><details className={space.savedOptions}><summary aria-label={'Opciones de '+post.learningCard!.title}><MoreHorizontal size={20} aria-hidden="true"/></summary><button type="button" disabled={busy} onClick={()=>onRemove(item.publicationId)}>Quitar de mis guardados</button></details></div><button className={space.startSaved} type="button" disabled={busy} onClick={()=>onStart(item.publicationId)}>Ya practiqué · Registrar logro <ArrowUpRight size={15} aria-hidden="true"/></button></>:<div className={space.savedUnavailable}><strong>Esta recomendación ya no está disponible.</strong><p>Su autor dejó de compartirla o cambió el acceso.</p><button type="button" disabled={busy} onClick={()=>onRemove(item.publicationId)}>Quitar pendiente</button></div>}</article>
  })}</div>
}

function SavedAdventureDialog({connection,busy,error,onStart,onRemove,onClose}:{connection:CommunityConnection;busy:boolean;error:string;onStart:(id:string)=>void;onRemove:(id:string)=>void;onClose:()=>void}) {
  const dialog=useCommunityDialog(),id=useId(),[category,setCategory]=useState('all')
  const fetchSaved=useCallback((cursor=0)=>learningApi.saved(cursor,category),[category])
  const page=usePaged<SavedLearning>(fetchSaved,connection.user.id+category)
  return <dialog ref={dialog} className={space.savedDialog} aria-labelledby={id} onCancel={event=>{event.preventDefault();if(!busy)onClose()}}><header className={space.savedDialogHeading}><div><span className={space.eyebrow}>TU LISTA PRIVADA</span><h2 id={id}>Mis próximas aventuras</h2></div><button type="button" className={space.closeItem} aria-label="Cerrar guardados" onClick={onClose} disabled={busy}><X size={20}/></button></header><p>Guárdalo hoy. Conviértelo en un logro cuando lo hayas practicado.</p><div className={space.collectionChips} role="group" aria-label="Filtrar guardados">{([['all','Todo'],['reading','Leer'],['music','Escuchar'],['screen','Ver']] as const).map(([key,label])=><button type="button" key={key} aria-pressed={category===key} onClick={()=>setCategory(key)}>{label}</button>)}</div>{page.loading&&<p role="status">Cargando guardados…</p>}<SavedRows items={page.items} busy={busy} onStart={onStart} onRemove={onRemove}/>{!page.loading&&!page.error&&!page.items.length&&<p>No tienes pendientes de este tipo. Puedes guardar más con «Me interesa».</p>}{(page.error||error)&&<p role="alert">{error||page.error}<button type="button" onClick={()=>{void page.load()}}>Actualizar guardados</button></p>}{page.cursor&&<button type="button" className={space.allSaved} disabled={page.loading} onClick={()=>{void page.load(page.cursor!)}}>Ver más guardados</button>}</dialog>
}
