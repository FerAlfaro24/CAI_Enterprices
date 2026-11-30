import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, Clapperboard, Music2 } from 'lucide-react'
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
  return <div className={s.studio}>
    <section aria-labelledby="learning-start-title"><header className={s.startHeading}><span className={s.kicker}>TÚ ELIGES CÓMO APRENDER</span><h2 id="learning-start-title">¿Con qué practicaste inglés hoy?</h2><p>Una página, una escena o una canción cuentan. Registra lo que aprendiste; se guarda para ti y compartirlo es opcional.</p></header>
      <div className={s.routes}>{Object.entries(learningActivities).map(([key, activity]) => {
        const Icon = key === 'reading' ? BookOpen : key === 'screen' ? Clapperboard : Music2
        return <button type="button" key={key} className={s.route} data-category={key} aria-label={activity.action} aria-describedby={`learning-route-${key}-hint`} onClick={() => setCategory(key as LearningCategory)}><span className={s.routeIcon} aria-hidden="true"><Icon size={42} strokeWidth={1.6}/></span><span className={s.routeEyebrow}>{activity.title}</span><strong>{activity.label}</strong><span className={s.routeHint} id={`learning-route-${key}-hint`}>{activity.hint}</span><span className={s.routeAction}>{activity.action}<ArrowUpRight size={18} aria-hidden="true"/></span></button>
      })}</div>
    </section>
    <header className={s.sectionHeading}><div><span className={s.kicker}>HISTORIAS QUE ABREN OTRAS HISTORIAS</span><h2>Inspírate con la comunidad.</h2><p>Lo que otros descubrieron puede ser tu próxima aventura.</p></div><button type="button" onClick={() => dispatch({ type: 'section', section: 'space' })}>Mi colección en Mi espacio ↗</button></header>
    {page.loading && <p role="status">Buscando descubrimientos…</p>}
    {!page.loading && !page.error && !visible.length && <div className={s.empty}><strong>Tu próximo descubrimiento empieza aquí.</strong><p>Cuando haya logros compartidos y aprobados por CAI, aparecerán en este espacio. Puedes empezar con una canción, una escena o una página.</p></div>}
    <div className={s.grid}>{visible.map(({ post }) => <article key={post.id} className={s.discoveryItem}><p className={s.author}>Un descubrimiento de <MemberLink member={connection.resolveMember(post.author.id)}/></p><LearningCard card={post.learningCard!} cover={post.photos?.[0]?.imagePath} onOpen={() => setDetail({ postId: post.id, comments: false })} /><div className={s.discoveryReactions}><ReactionsBar post={state.posts.find(current=>current.id===post.id)!}/></div><div className={s.discoveryFooter}><InterestButton publicationId={post.id} /><button type="button" onClick={() => setDetail({ postId: post.id, comments: true })}>Ver historia ↗</button></div></article>)}</div>
    {page.error && <p className={s.error} role="alert">{page.error} <button type="button" onClick={() => { void page.load() }}>Reintentar</button></p>}{page.cursor && <button type="button" className={s.loadMore} disabled={page.loading} onClick={() => { void page.load(page.cursor!) }}>Descubrir más</button>}
    {category && <LearningEditor category={category} connection={connection} onClose={() => setCategory(null)} />}
  </div>
}

export function NextAdventure({ connection, compact = false }: { connection: CommunityConnection; compact?: boolean }) {
  const {state}=useCommunity()
  const page = usePaged<SavedLearning>(learningApi.saved, connection.user.id), [prefill, setPrefill] = useState<LearningPrefill | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(''), lock = useRef(false)
  const start = async (id: string) => {
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    try { setPrefill(await learningApi.prefill(id)) }
    catch (error) { setError((error as Error).message); void page.load() }
    finally { lock.current = false; setBusy(false) }
  }
  const remove = async (id: string) => { if (lock.current) return; lock.current = true; setBusy(true); setError(''); try { await learningApi.interest(id, false); window.dispatchEvent(new CustomEvent('cai-learning-saved')) } catch (error) { setError((error as Error).message) } finally { lock.current = false; setBusy(false) } }
  return <section className={compact ? space.adventures : s.studio} aria-label="Mi próxima aventura"><header className={compact ? space.savedHeading : s.sectionHeading}><div><span className={s.kicker}>GUARDADO PARA DESPUÉS · SOLO TÚ</span><h2>Mi próxima aventura</h2><p>Obras que te interesan. Todavía no son logros: primero viene tu experiencia.</p></div></header>
    {page.loading && <p role="status">Cargando tus pendientes…</p>}{!page.loading && !page.error && !page.items.length && <div className={compact ? space.savedEmpty : s.empty}><strong>Una lista llena de posibilidades.</strong><p>Toca «Me interesa» en un logro compartido para guardarlo aquí.</p></div>}
    <div className={compact ? space.savedList : s.grid}>{page.items.map(item => <article key={item.publicationId} className={s.discoveryItem}>{item.recommendation&&state.posts.some(post=>post.id===item.publicationId&&post.status==='approved') ? <>{compact ? <div className={space.savedWork}>{item.recommendation.post.photos?.[0] && <img src={item.recommendation.post.photos[0].imagePath} alt="" loading="lazy"/>}<div><strong>{item.recommendation.post.learningCard!.title}</strong><small>{learningActivities[item.recommendation.post.learningCard!.category].label}</small></div></div> : <LearningCard card={{ ...item.recommendation.post.learningCard!, practice: '', expression: '', details: { creator: item.recommendation.post.learningCard!.details.creator } }} cover={item.recommendation.post.photos?.[0]?.imagePath} />}<div className={s.savedActions}><button type="button" className={s.primary} disabled={busy} onClick={() => { void start(item.publicationId) }}>Ya lo hice · Registrar</button><button type="button" disabled={busy} onClick={() => { void remove(item.publicationId) }}>Quitar</button></div></> : <div className={s.unavailable}><h3>Esta recomendación ya no está disponible.</h3><p>Su autor dejó de compartirla o cambió el acceso. Puedes retirarla de tu lista.</p><div className={s.savedActions}><button type="button" disabled={busy} onClick={() => { void remove(item.publicationId) }}>Quitar pendiente</button></div></div>}</article>)}</div>
    {(page.error || error) && <p role="alert" className={s.error}>{error || page.error}<button type="button" onClick={() => { void page.load() }}>Actualizar lista</button></p>}{page.cursor && <button type="button" className={s.loadMore} disabled={page.loading} onClick={() => { void page.load(page.cursor!) }}>Ver más pendientes</button>}
    {prefill && <LearningEditor category={prefill.category} prefill={prefill} connection={connection} onClose={() => setPrefill(null)} />}
  </section>
}
