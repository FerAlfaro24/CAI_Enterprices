import { Search } from 'lucide-react'
import {useCollectionBrowser} from './useCollectionBrowser'
import {useState} from 'react'
import type {LearningAchievement,LearningCategory} from '../../../../server/contracts'
import type {CommunityConnection} from '../connection'
import {useCommunityDialogs} from '../dialogContext'
import {LearningEditor} from './LearningEditor'
import {LearningCard} from './LearningCard'
import { CollectionShelves } from '../components/CollectionShelves'
import { useCommunityDialog } from '../useCommunityDialog'
import space from '../components/personalSpace.module.css'
import {learningActivities as activities} from './learningActivities'
import s from './learning.module.css'
const status={none:'Solo para mí',pending:'En revisión',approved:'Validado por CAI',changes:'Necesita un ajuste'}
export function LearningCollection({ connection, presentation = 'cards', preview = false }: {
    presentation?: 'cards' | 'shelves';
    preview?: boolean;
    connection: CommunityConnection;
}) {
    const [editor, setEditor] = useState<{
        item: LearningAchievement | null;
        category: LearningCategory;
    } | null>(null);
    const browse = useCollectionBrowser(connection, !preview);
    const [selected, setSelected] = useState<number | null>(null);
    const run = async (operation: Promise<boolean>) => { if (await operation) {
        browse.reload();
    } };
    const { setDetail } = useCommunityDialogs();
    const items = preview ? connection.achievements.items : browse.page?.items ?? [];
    const renderItem = (item: LearningAchievement) => { const activity = activities[item.category], pending = item.review === 'pending', editable = !pending && !item.validatedAt && (!item.publication || ['rechazada', 'retirada'].includes(item.publication.status)), shared = item.publication?.status === 'publicada', postPending = item.publication?.status === 'pendiente'; return <article key={item.id} className={s.learningCard}><div className={s.cardTop}><span>{activity.symbol} {activity.title}</span><span className={s.state}>{item.state === 'draft' ? 'Borrador' : status[item.review]}</span></div><LearningCard full card={{...item,details:item.details??{}}} cover={item.images[0]?.imagePath}/>{item.images.length>1 && <div className={s.photoRow}>{item.images.slice(1).map(image=><img key={image.id} src={image.imagePath} alt={"Otra imagen de "+item.title}/>)}</div>}<p className={s.help}>{shared ? 'Compartido con la comunidad' : postPending ? 'Publicación en revisión' : pending ? 'Validación privada: no se publicará' : 'Solo tú puedes ver este logro aquí.'}</p>{item.reason && <p className={s.feedback}><b>Coordinación:</b> {item.reason}</p>}<div className={s.cardActions}>{editable && <button type="button" onClick={() => setEditor({ item, category: item.category })}>Editar logro</button>}{item.state === 'completed' && !pending && !postPending && !shared && <><button type="button" className={s.primary} disabled={connection.busy || !connection.submissionsOpen} onClick={() => { void run(connection.submitAchievement(item, true)); }}>Enviar para publicar</button>{!item.validatedAt && <button type="button" disabled={connection.busy} onClick={() => { void run(connection.submitAchievement(item, false)); }}>Validar sin publicar</button>}</>}{pending && <button type="button" disabled={connection.busy} onClick={() => { void run(connection.cancelAchievement(item)); }}>Retirar solicitud</button>}{shared && <><button type="button" onClick={() => setDetail({ postId: item.publication!.id, comments: false })}>Ver publicación</button><button type="button" disabled={connection.busy} onClick={() => { void run(connection.withdrawAchievement(item.publication!)); }}>Dejar de compartir</button></>}{postPending && !pending && <button type="button" disabled={connection.busy} onClick={() => { void run(connection.withdrawAchievement(item.publication!)); }}>Retirar publicación</button>}</div></article> };
    return <div className={presentation === 'shelves' ? space.shelfCollection : s.studio}><header className={s.collectionHeading} hidden={presentation === 'shelves'}><div><h2>Tu historia de aprendizaje</h2><p>Un logro es lo que haces. Una insignia reconoce tu recorrido.</p></div></header>
 {!preview && <div className={space.collectionTools}><div className={space.collectionChips} role="group" aria-label="Tipo de descubrimiento">{([['all','Todo'],['reading','Lectura'],['music','Música'],['screen','Cine y series']] as const).map(([key,label])=><button type="button" key={key} aria-pressed={browse.query.category===key} onClick={()=>browse.setQuery(old=>({...old,category:key}))}>{label}{browse.counts&&<small>{browse.counts[key]}</small>}</button>)}</div><div className={space.searchRow}><label><Search size={18} aria-hidden="true"/><span className={space.srOnly}>Buscar en toda mi colección</span><input type="search" maxLength={120} placeholder="Buscar libro, canción o película…" value={browse.query.q} onChange={event=>browse.setQuery(old=>({...old,q:event.target.value}))}/></label><label><span className={space.srOnly}>Orden de mi colección</span><select aria-label="Orden de mi colección" value={browse.query.sort} onChange={event=>browse.setQuery(old=>({...old,sort:event.target.value as typeof old.sort}))}><option value="recent">Más recientes</option><option value="oldest">Más antiguos</option></select></label><label><span className={space.srOnly}>Estado de mis logros</span><select aria-label="Estado de mis logros" value={browse.query.status} onChange={event=>browse.setQuery(old=>({...old,status:event.target.value as typeof old.status}))}><option value="all">Todos los estados</option><option value="private">Privados</option><option value="published">Publicados</option><option value="draft">Borradores</option></select></label></div><p role="status">{browse.loading||!browse.page?'Buscando en tu colección…':`${browse.page.filteredTotal} ${browse.page.filteredTotal===1?'descubrimiento':'descubrimientos'} · búsqueda en toda tu colección`}</p></div>}
 {!items.length && presentation !== 'shelves' && <div className={s.empty}><span aria-hidden="true">🌱</span><h3>Algo pequeño puede ser tu primer logro.</h3><p>Prueba con una escena, una página o una canción. Elige una tarjeta para empezar.</p></div>}
 {!preview && !browse.page && !browse.error ? <p className={space.loadingCollection}>Preparando tu colección…</p> : !preview && browse.page && !items.length && (browse.query.q || browse.query.category!=='all' || browse.query.status!=='all') ? <div className={space.softEmpty}><Search size={28}/><p>No encontramos descubrimientos con estos filtros.</p><button type="button" onClick={()=>browse.setQuery({q:'',category:'all',status:'all',sort:'recent'})}>Limpiar filtros</button></div> : presentation === 'shelves' ? <CollectionShelves own preview={preview} category={preview?'all':browse.query.category} items={items.map(item => ({id:String(item.id),category:item.category,title:item.title,cover:item.images[0]?.imagePath,draft:item.state==='draft',onOpen:()=>setSelected(item.id)}))} onCreate={category=>setEditor({item:null,category})} /> : <div className={s.collection}>{items.map(renderItem)}</div>}
 {selected !== null && items.some(item=>item.id===selected) && <CollectionItemDialog onClose={()=>setSelected(null)}>{renderItem(items.find(item=>item.id===selected)!)}</CollectionItemDialog>}
 {!preview && browse.page?.nextCursor && <button type="button" disabled={browse.loading} onClick={()=>{void browse.more()}}>Ver logros anteriores</button>}{browse.error && <p role="alert">{browse.error}<button type="button" onClick={browse.reload}>Reintentar colección</button></p>}{editor && <LearningEditor key={editor.item?.id ?? editor.category} {...editor} connection={connection} onClose={() => { setEditor(null); browse.reload(); }}/>}</div>;
}

function CollectionItemDialog({children,onClose}:{children:import('react').ReactNode;onClose:()=>void}) {
 const dialog=useCommunityDialog()
 return <dialog ref={dialog} className={space.itemDialog} aria-label="Detalle de mi logro" onCancel={event=>{event.preventDefault();onClose()}}><button type="button" className={space.closeItem} onClick={onClose} aria-label="Cerrar logro">✕</button><div className={s.studio}>{children}</div></dialog>
}
