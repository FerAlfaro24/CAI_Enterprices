import { useEffect, useId, useRef, useState } from 'react'
import type { LearningAchievement, LearningCategory, LearningDetails, LearningDraft, LearningPrefill } from '../../../../server/contracts'
import { learningLimits } from '../../../../shared/learning'
import type { CommunityConnection } from '../connection'
import { useCommunityDialog } from '../useCommunityDialog'
import { LearningCard } from './LearningCard'
import { learningActivities } from './learningActivities'
import { MotionButton } from '../components/CommunityMotion'
import s from './collectibles.module.css'

const modes = ['Escuché', 'Leí la letra', 'Canté', 'Repetí frases', 'Traduje palabras']
function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('No pudimos leer la imagen.')); reader.readAsDataURL(file) })
}
export function LearningEditor({ item = null, category, prefill, connection, onClose }: { item?: LearningAchievement | null; category: LearningCategory; prefill?: LearningPrefill; connection: CommunityConnection; onClose: () => void }) {
  const dialog = useCommunityDialog(), id = useId()
  const [draft, setDraft] = useState<LearningDraft>(() => item ? { category: item.category, title: item.title, practice: item.practice, expression: item.expression, example: item.example, details: item.details ?? {}, originPublicationId: item.originPublicationId, state: item.state, images: item.images.map(image => ({ id: image.id })) } : { category, title: prefill?.title ?? '', practice: '', expression: '', example: '', details: prefill?.details ?? {}, originPublicationId: prefill?.publicationId, state: 'draft', images: prefill?.images.map(image => ({ sourceImageId: image.id })) ?? [] })
  const [initial] = useState(() => JSON.stringify(draft)), request = useRef({ fingerprint: '', key: crypto.randomUUID() }), alive = useRef(true), processing = useRef(false)
  const [error, setError] = useState(''), [localBusy, setLocalBusy] = useState(false), [discard, setDiscard] = useState(false), [preview, setPreview] = useState(false), [saved, setSaved] = useState<LearningAchievement | null>(null)
  const busy = connection.busy || localBusy, dirty = !saved && JSON.stringify(draft) !== initial
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  useEffect(() => { const prevent = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }; if (dirty) window.addEventListener('beforeunload', prevent); return () => window.removeEventListener('beforeunload', prevent) }, [dirty])
  const activity = learningActivities[draft.category], details = draft.details ?? {}
  const detail = (key: keyof LearningDetails, value: string | string[]) => setDraft(old => ({ ...old, details: { ...old.details, [key]: value } }))
  const close = () => { if (busy || processing.current) return; if (dirty) setDiscard(true); else onClose() }
  const source = (image: LearningDraft['images'][number]) => 'data' in image ? image.data : 'sourceImageId' in image ? prefill?.images.find(value => value.id === image.sourceImageId)?.imagePath : item?.images.find(value => value.id === image.id)?.imagePath
  const files = async (list: FileList | null) => {
    if (!list || processing.current || busy) return
    const selected = Array.from(list)
    if (draft.images.length + selected.length > 3 || selected.some(file => !['image/jpeg', 'image/png'].includes(file.type) || file.size > 3 * 1024 * 1024)) { setError('Puedes añadir hasta tres imágenes JPEG o PNG de3MB cada una.'); return }
    processing.current = true; setLocalBusy(true); setError('')
    try { const images = await Promise.all(selected.map(readFile)); if (alive.current) setDraft(old => ({ ...old, images: [...old.images, ...images.map(data => ({ data }))] })) }
    catch (error) { if (alive.current) setError((error as Error).message) }
    finally { processing.current = false; if (alive.current) setLocalBusy(false) }
  }
  const save = async (state: 'draft' | 'completed') => {
    if (busy || processing.current) return
    if (!draft.title.trim() || (state === 'completed' && !draft.practice.trim())) { setError('Escribe el nombre de la obra' + (state === 'completed' ? ' y qué aprendiste. Lo demás es opcional.' : ' para reconocer tu borrador.')); document.getElementById(id + (!draft.title.trim() ? '-title' : '-practice'))?.focus(); return }
    processing.current = true; setLocalBusy(true); setError('')
    const value = { ...draft, state }, fingerprint = JSON.stringify(value)
    if (request.current.fingerprint !== fingerprint) request.current = { fingerprint, key: crypto.randomUUID() }
    try {
      const result = await connection.saveAchievement(item?.id ?? null, value, request.current.key, item?.revision)
      if (alive.current && result) { setSaved(result); window.dispatchEvent(new CustomEvent('cai-learning-saved')); dialog.current?.scrollTo({ top: 0 }); }
    } finally { processing.current = false; if (alive.current) setLocalBusy(false) }
  }
  const extra = (label: string, key: keyof LearningDetails, placeholder = '', max = 200) => <label className={s.field}><span>{label} <small>Opcional</small></span><input maxLength={max} value={String(details[key] ?? '')} placeholder={placeholder} onChange={event => detail(key, event.target.value)} /></label>
  return <dialog ref={dialog} className={s.editor} aria-labelledby={id + '-heading'} onCancel={event => { event.preventDefault(); close() }}>
    <header className={s.editorTop}><span>{activity.label.toUpperCase()} · TU HISTORIA EN CAI</span><button type="button" aria-label="Cerrar registro de logro" disabled={busy} onClick={close}>✕</button></header>
    {saved ? <section className={s.success}><span aria-hidden="true">✦</span><h2 id={id + '-heading'}>{saved.state === 'draft' ? 'Tu historia ya empezó.' : 'Un descubrimiento más. Tuyo.'}</h2><p role="status">{saved.state === 'draft' ? 'Borrador guardado en Mi espacio. Puedes terminarlo cuando quieras.' : 'Logro guardado en privado en Mi espacio. Tú eliges si lo compartes.'}</p><LearningCard card={{ ...saved, details: saved.details ?? {} }} cover={saved.images[0]?.imagePath} />
      <div className={s.actions}>{saved.state === 'completed' && <><button type="button" className={s.primary} disabled={busy || !connection.submissionsOpen} onClick={() => { void connection.submitAchievement(saved, true).then(ok => { if (ok) onClose() }) }}>Enviar para publicar</button><button type="button" disabled={busy} onClick={() => { void connection.submitAchievement(saved, false).then(ok => { if (ok) onClose() }) }}>Validar sin publicar</button></>}<button type="button" disabled={busy} onClick={onClose}>Conservar para mí</button></div>{connection.error && <p role="alert" className={s.error}>{connection.error}</p>}<p>Publicar requiere revisión de CAI. Guardar no concede puntos ni una insignia nueva.</p></section> : <div className={s.editorGrid}>
      <form className={s.form} aria-label={'Registrar ' + activity.label.toLowerCase()} onSubmit={event => { event.preventDefault(); void save('completed') }}>
        <span className={s.kicker}>UN PEQUEÑO PASO. UNA GRAN HISTORIA.</span><h2 id={id + '-heading'}>{activity.title}</h2><p className={s.intro}>Una canción, una página o una escena también cuentan. Escribe en español, inglés o mezcla los dos. Primero se guarda solo para ti.</p>
        <button type="button" className={s.previewToggle} aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? 'Ocultar vista previa ↓' : 'Ver mi tarjeta ↓'}</button>
        {preview && <div className={s.mobileCard}><LearningCard full card={{...draft,details}} cover={draft.images[0]?source(draft.images[0]):undefined}/></div>}
        <fieldset disabled={busy}>
          <label className={s.field}><span>{activity.name} *</span><input id={id + '-title'} aria-required="true" maxLength={learningLimits.titleMax} value={draft.title} placeholder={activity.work} onChange={event => setDraft({ ...draft, title: event.target.value })} /><small>Solo el nombre · {draft.title.length}/{learningLimits.titleMax}</small></label>
          {activity.creator && extra(activity.creator, 'creator', draft.category === 'music' ? 'The Beatles' : 'Antoine de Saint-Exupéry')}
          {draft.category === 'screen' && <><label className={s.field}><span>¿Película o serie? <small>Opcional</small></span><select value={details.screenType ?? ''} onChange={event => detail('screenType', event.target.value)}><option value="">Elegir tipo</option><option value="movie">Película</option><option value="series">Serie</option></select></label>{details.screenType === 'series' && <div className={s.twoFields}>{extra('Temporada', 'season', '1')}{extra('Episodio', 'episode', 'The one where…')}</div>}</>}
          <label className={s.field}><span>{activity.prompt} *</span><textarea id={id + '-practice'} aria-required="true" maxLength={learningLimits.practiceMax} rows={4} value={draft.practice} placeholder={activity.example} onChange={event => setDraft({ ...draft, practice: event.target.value })} /><small>Tu experiencia, con tus palabras · {draft.practice.length}/{learningLimits.practiceMax}</small></label>
          <label className={s.field}><span>Palabras o frases que aprendiste <small>Opcional</small></span><textarea maxLength={learningLimits.expressionMax} rows={2} value={draft.expression} placeholder="Una palabra nueva o una frase breve que quieras recordar." onChange={event => setDraft({ ...draft, expression: event.target.value })} /></label>
          <label className={s.field}><span>{draft.category === 'music' ? 'La portada de tu descubrimiento' : draft.category === 'reading' ? 'La portada de tu lectura' : 'El cartel de tu historia'} <small>Opcional</small></span><input type="file" accept="image/jpeg,image/png" multiple disabled={draft.images.length >= 3} onChange={event => { void files(event.target.files); event.target.value = '' }} /><small>Hasta tres JPEG/PNG ·3MB cada una. La primera será la portada.</small></label>
          <div className={s.attachments}>{draft.images.map((image, index) => <figure key={index}><img src={source(image)} alt={'Imagen adjunta ' + (index + 1)} /><figcaption>{index === 0 ? '✦ Portada' : `Imagen ${index + 1}`}</figcaption>{index > 0 && <button type="button" aria-label={'Usar imagen ' + (index + 1) + ' como portada'} onClick={() => setDraft({ ...draft, images: [image, ...draft.images.filter((_, i) => i !== index)] })}>Usar de portada</button>}<button type="button" aria-label={'Quitar imagen ' + (index + 1)} onClick={() => setDraft({ ...draft, images: draft.images.filter((_, i) => i !== index) })}>Quitar</button></figure>)}</div>
          <details className={s.optional}><summary>Hazla más tuya · Detalles opcionales</summary><div>
            {draft.category === 'music' && <div><p>¿Cómo practicaste?</p><div className={s.modes}>{modes.map(mode => <button type="button" key={mode} aria-pressed={details.practiceModes?.includes(mode) ?? false} onClick={() => detail('practiceModes', details.practiceModes?.includes(mode) ? details.practiceModes.filter(value => value !== mode) : [...(details.practiceModes ?? []), mode])}>{mode}</button>)}</div></div>}
            {draft.category === 'reading' && <>{extra('Lo que leíste', 'readingAmount', 'Una página, el capítulo3, un artículo…')}{extra('Una cita breve que recuerdas', 'favoriteQuote', 'Solo un fragmento breve, no páginas completas.', 300)}</>}
            {draft.category === 'screen' && <>{extra('¿Cuánto viste?', 'watchScope', 'Una escena, un episodio o la película completa')}<div className={s.twoFields}>{extra('Idioma del audio', 'audioLanguage', 'Inglés')}{extra('Idioma de subtítulos', 'subtitlesLanguage', 'Español / sin subtítulos')}</div></>}
            <label className={s.field}><span>¿A quién se lo recomendarías? <small>Opcional</small></span><textarea maxLength={1000} rows={2} value={details.recommendation ?? ''} onChange={event => detail('recommendation', event.target.value)} placeholder="Tu opinión también cuenta." /></label>
            {item?.example && <label className={s.field}><span>Tu ejemplo anterior</span><textarea maxLength={learningLimits.legacyExampleMax} value={draft.example} onChange={event => setDraft({ ...draft, example: event.target.value })} /></label>}
          </div></details>
        </fieldset>
        {(error || connection.error) && <p role="alert" className={s.error}>{error || connection.error}</p>}
        <div className={s.actions}><button type="button" disabled={busy} onClick={() => { void save('draft') }}>Guardar borrador</button><MotionButton type="submit" className={s.primary} disabled={busy}>{busy ? 'Guardando…' : 'Guardar mi logro'}</MotionButton></div><p className={s.intro}>* Nombre y aprendizaje para completar. Compartirlo es opcional y pasa por revisión.</p>
      </form>
      <aside className={s.preview} aria-label="Vista previa de mi tarjeta"><span className={s.kicker}>ASÍ SE ESTÁ CONTANDO TU HISTORIA</span><LearningCard full card={{ ...draft, details }} cover={draft.images[0] ? source(draft.images[0]) : undefined} /><p>Vista previa · Todavía no se ha publicado.</p></aside>
    </div>}
    {discard && <section className={s.discard} aria-label="Cambios sin guardar"><p role="alert">Tienes cambios sin guardar. ¿Quieres salir y descartarlos?</p><button type="button" onClick={() => setDiscard(false)}>Seguir editando</button><button type="button" onClick={onClose}>Descartar y salir</button></section>}
  </dialog>
}
