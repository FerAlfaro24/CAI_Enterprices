import { SpacePublications } from './SpacePublications'
import { useCommunity } from '../context'
import {LearningCard} from '../achievements/LearningCard'
import { useEffect, useRef, useState } from 'react';
import type { SocialProfile } from '../../../../server/contracts';
import type { CommunityConnection } from '../connection';
import { learningApi } from '../../local-access/api';
import { BadgeArtwork } from '../achievements/BadgeArtwork';
import { useCommunityDialogs } from '../dialogContext';
import s from '../achievements/learning.module.css';
export function SocialProfileContent({ memberId, connection, onClose, onProfileLoaded, view, preview = false, hidePosts = false }: {
    hidePosts?: boolean;
    view?: 'posts' | 'achievements';
    preview?: boolean;
    memberId: string;
    connection: CommunityConnection;
    onClose: () => void;
    onProfileLoaded?: (profile: SocialProfile | null) => void;
}) {
    const [data, setData] = useState<SocialProfile | null>(null), [localTab, setTab] = useState<'posts' | 'achievements' | 'badges' | 'photos'>('posts'), [loading, setLoading] = useState(true), [error, setError] = useState(''), sequence = useRef(0);
    const {state}=useCommunity();
    const feedVersion=state.posts.filter(post=>post.authorId===memberId).map(post=>`${post.id}:${post.reactionRevision}:${post.commentCount}`).join('|');
    const tab = view ?? localTab;
    const { setDetail } = useCommunityDialogs();
    const identity = connection.resolveMember(memberId)
    const identityVersion = [identity.alias, identity.avatarPath, identity.coverPath].join('|')
    const read = async (before = 0) => {
        const version = ++sequence.current;
        setLoading(true);
        setError('');
        try {
            const result = await learningApi.profile(memberId, before);
            if (version === sequence.current) {
                const combined = before && data ? {...result, posts:[...data.posts,...result.posts]} : result;
                setData(combined);
                onProfileLoaded?.(combined);
            }
        }
        catch (error) {
            if (version === sequence.current) {
                setData(null);
                onProfileLoaded?.(null);
                connection.handleFailure(error);
                setError((error as Error).message);
            }
        }
        finally {
            if (version === sequence.current)
                setLoading(false);
        }
    };
    useEffect(() => { const generation = sequence; let active = true; const version = ++sequence.current; void learningApi.profile(memberId).then(result => { if (active && sequence.current === version) {
        setData(result);
        onProfileLoaded?.(result);
        setError('');
    } }).catch(error => { if (active && sequence.current === version) {
        setData(null);
        onProfileLoaded?.(null);
        setError((error as Error).message);
    } }).finally(() => { if (active && sequence.current === version)
        setLoading(false); }); return () => { active = false; generation.current++; }; }, [memberId, identityVersion, onProfileLoaded, feedVersion]);
    if(view)return <section aria-label="Publicaciones compartidas del espacio">{error&&<p role="alert">{error}<button type="button" onClick={()=>{void read()}}>Volver a cargar</button></p>}{loading&&<p role="status">Cargando publicaciones…</p>}{!preview&&!hidePosts&&data?.nextCursor&&<p className={s.help}>Los filtros se aplican a las publicaciones cargadas. Puedes ampliar la selección con «Ver publicaciones anteriores».</p>}{!hidePosts&&data&&<SpacePublications posts={data.posts} preview={preview} onClose={onClose}/>} {!preview&&data?.nextCursor&&<button type="button" className={s.refreshProfile} disabled={loading} onClick={()=>{void read(data.nextCursor!)}}>{hidePosts?'Ver descubrimientos anteriores':'Ver publicaciones anteriores'}</button>}</section>;
    const matches = data?.posts.filter(post => tab !== 'achievements' || post.learningId !== undefined) ?? [];
    const posts = preview ? matches.slice(0, 3) : matches;
    return <section aria-label={memberId === connection.user.publicId ? 'Mi perfil compartido' : 'Actividad compartida del compañero'}><div hidden={!!view}><h3>{memberId === connection.user.publicId ? 'Lo que compartes' : 'Su recorrido en CAI'}</h3><p className={s.help}>Publicaciones, logros compartidos e insignias. Los registros privados permanecen privados.</p><div className={s.socialTabs} role="group" aria-label="Colección del perfil">{([['posts', 'Publicaciones'], ['achievements', 'Logros'], ['badges', 'Insignias'], ['photos', 'Fotos']] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</div></div>
 <button hidden={preview} type="button" className={s.refreshProfile} disabled={loading} onClick={() => { void read(); }}>Actualizar perfil</button>
 {error && <p role="alert">{error}<button type="button" onClick={() => { void read(); }}>Volver a cargar perfil</button></p>}{loading && <p role="status">Cargando colección…</p>}
 <div hidden={hidePosts}>{tab === 'photos' ? <div className={s.socialBadges}>{data?.posts.flatMap(post => (post.photos ?? []).map(photo => <button type="button" key={post.id + photo.id} onClick={() => { onClose(); setDetail({postId:post.id,comments:false}); }}><img src={photo.imagePath} alt={photo.alt} loading="lazy" style={{width:'100%',borderRadius:16}} /></button>))}{!loading && data && !data.posts.some(post => post.photos?.length) && <p>Todavía no hay fotos compartidas en esta página.</p>}{!preview && data?.nextCursor && <button type="button" disabled={loading} onClick={() => { void read(data.nextCursor!); }}>Ver actividad anterior</button>}</div> : tab === 'badges' ? <div className={s.socialBadges}>{data?.badges.map(grant => <article key={grant.id}><BadgeArtwork badgeId={grant.badge.id} symbol={grant.badge.symbol}/><h3>{grant.badge.title}</h3><small>{new Date(grant.awardedAt).toLocaleDateString('es-MX')}</small></article>)}{!loading && data && !data.badges.length && <p>Aún no hay insignias obtenidas.</p>}</div> : <div className={s.socialList}>{posts.map(post => <article className={s.socialPost} key={post.id}><h3>{post.title}</h3>{post.learningCard?<LearningCard showTitle={false} card={post.learningCard} cover={post.photos?.[0]?.imagePath}/>:<>{post.photos?.slice(0,1).map(image=><img key={image.id} src={image.imagePath} alt={image.alt} loading="lazy"/>)}<p>{post.body.length>220?post.body.slice(0,220)+'…':post.body}</p></>}<button type="button" onClick={() => { onClose(); setDetail({ postId: post.id, comments: true }); }}>Ver publicación y comentarios</button></article>)}{!loading && data && !posts.length && <p>{tab === 'achievements' ? 'No hay logros compartidos en esta página.' : 'Todavía no hay publicaciones compartidas.'}</p>}{!preview && data?.nextCursor && <button type="button" disabled={loading} onClick={() => { void read(data.nextCursor!); }}>Ver actividad anterior</button>}</div>}
 </div>{hidePosts && !preview && data?.nextCursor && <button type="button" disabled={loading} onClick={()=>{void read(data.nextCursor!);}}>Ver descubrimientos anteriores</button>}
 </section>;
}
