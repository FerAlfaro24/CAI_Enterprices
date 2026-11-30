import {useState} from 'react'
import type {LearningAchievement,LearningCategory} from '../../../../server/contracts'
import type {CommunityConnection} from '../connection'
import {learningApi} from '../../local-access/api'
import {useCommunityDialogs} from '../dialogContext'
import {LearningEditor} from './LearningEditor'
import {LearningCard} from './LearningCard'
import {learningActivities as activities} from './learningActivities'
import s from './learning.module.css'
const status={none:'Solo para mí',pending:'En revisión',approved:'Validado por CAI',changes:'Necesita un ajuste'}
export function LearningCollection({ connection }: {
    connection: CommunityConnection;
}) {
    const [editor, setEditor] = useState<{
        item: LearningAchievement | null;
        category: LearningCategory;
    } | null>(null), [older, setOlder] = useState<LearningAchievement[]>([]), [cursor, setCursor] = useState<number | null | undefined>(undefined), [loading, setLoading] = useState(false), [error, setError] = useState('');
    const run = async (operation: Promise<boolean>) => { if (await operation) {
        setOlder([]);
        setCursor(undefined);
    } };
    const { setDetail } = useCommunityDialogs();
    const items = [...connection.achievements.items, ...older.filter(item => !connection.achievements.items.some(current => current.id === item.id))];
    const more = async () => { setLoading(true); setError(''); try {
        const page = await learningApi.mine(cursor === undefined ? connection.achievements.nextCursor ?? 0 : cursor ?? 0);
        setOlder(old => [...old, ...page.items]);
        setCursor(page.nextCursor);
    }
    catch (error) {
        connection.handleFailure(error);
        setError((error as Error).message);
    }
    finally {
        setLoading(false);
    } };
    return <div className={s.studio}><header className={s.collectionHeading}><div><h2>Tu historia de aprendizaje</h2><p>Un logro es lo que haces. Una insignia reconoce tu recorrido.</p></div></header>
 {!items.length && <div className={s.empty}><span aria-hidden="true">🌱</span><h3>Algo pequeño puede ser tu primer logro.</h3><p>Prueba con una escena, una página o una canción. Elige una tarjeta para empezar.</p></div>}
 <div className={s.collection}>{items.map(item => { const activity = activities[item.category], pending = item.review === 'pending', editable = !pending && !item.validatedAt && (!item.publication || ['rechazada', 'retirada'].includes(item.publication.status)), shared = item.publication?.status === 'publicada', postPending = item.publication?.status === 'pendiente'; return <article key={item.id} className={s.learningCard}><div className={s.cardTop}><span>{activity.symbol} {activity.title}</span><span className={s.state}>{item.state === 'draft' ? 'Borrador' : status[item.review]}</span></div><LearningCard full card={{...item,details:item.details??{}}} cover={item.images[0]?.imagePath}/>{item.images.length>1 && <div className={s.photoRow}>{item.images.slice(1).map(image=><img key={image.id} src={image.imagePath} alt={"Otra imagen de "+item.title}/>)}</div>}{item.example && <blockquote>{item.example}</blockquote>}<p className={s.help}>{shared ? 'Compartido con la comunidad' : postPending ? 'Publicación en revisión' : pending ? 'Validación privada: no se publicará' : 'Solo tú puedes ver este logro aquí.'}</p>{item.reason && <p className={s.feedback}><b>Coordinación:</b> {item.reason}</p>}<div className={s.cardActions}>{editable && <button type="button" onClick={() => setEditor({ item, category: item.category })}>Editar logro</button>}{item.state === 'completed' && !pending && !postPending && !shared && <><button type="button" className={s.primary} disabled={connection.busy || !connection.submissionsOpen} onClick={() => { void run(connection.submitAchievement(item, true)); }}>Enviar para publicar</button>{!item.validatedAt && <button type="button" disabled={connection.busy} onClick={() => { void run(connection.submitAchievement(item, false)); }}>Validar sin publicar</button>}</>}{pending && <button type="button" disabled={connection.busy} onClick={() => { void run(connection.cancelAchievement(item)); }}>Retirar solicitud</button>}{shared && <><button type="button" onClick={() => setDetail({ postId: item.publication!.id, comments: false })}>Ver publicación</button><button type="button" disabled={connection.busy} onClick={() => { void run(connection.withdrawAchievement(item.publication!)); }}>Dejar de compartir</button></>}{postPending && !pending && <button type="button" disabled={connection.busy} onClick={() => { void run(connection.withdrawAchievement(item.publication!)); }}>Retirar publicación</button>}</div></article>; })}</div>
 {(cursor === undefined ? connection.achievements.nextCursor : cursor) && <button type="button" disabled={loading} onClick={() => { void more(); }}>Ver logros anteriores</button>}{error && <p role="alert">{error}</p>}{editor && <LearningEditor key={editor.item?.id ?? editor.category} {...editor} connection={connection} onClose={() => { setEditor(null); setOlder([]); setCursor(undefined); }}/>}</div>;
}
