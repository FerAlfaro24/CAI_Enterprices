import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { StudentProfileDraft } from '../../local-access/api'
import { avatarColors } from '../../signup/profile-options'
import type { CommunityConnection } from '../connection'
import c from '../community.module.css'
import s from './profileEditor.module.css'

export function OwnProfileForm({ connection, initiallyEditing = false }: { connection: CommunityConnection; initiallyEditing?:boolean }) {
  const id = useId(), sending = useRef(false), alive = useRef(true)
  const [draft, setDraft] = useState<StudentProfileDraft | null>(()=>initiallyEditing?{displayName:connection.profile.displayName,avatarColor:connection.profile.avatarColor,revision:connection.profile.revision}:null)
  const [error, setError] = useState(''), [loading, setLoading] = useState(false)
  const profile = connection.profile, busy = loading || connection.busy
  const changed = draft !== null && draft.revision !== profile.revision
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const pick = (kind: 'avatar' | 'cover', file?: File) => {
    if (!file || busy) return
    setError('')
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 3 * 1024 * 1024) {
      setError('Elige una imagen JPEG o PNG de hasta 3 MB.'); return
    }
    setLoading(true)
    const reader = new FileReader()
    reader.onload = () => { if (alive.current) { setDraft(old => old ? { ...old, [kind]: String(reader.result) } : null); setLoading(false) } }
    reader.onerror = () => { if (alive.current) { setError('No pudimos leer la imagen. Intenta con otra.'); setLoading(false) } }
    reader.readAsDataURL(file)
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!draft || busy || sending.current) return
    if (changed) { setError('Tu perfil cambió. Carga el perfil actual antes de guardar.'); return }
    if (!draft.displayName.trim() || draft.displayName.trim().length > 141 || /[\p{Cc}\p{Cf}]/u.test(draft.displayName)) { setError('Escribe un apodo de 1 a 141 caracteres, en una sola línea.'); return }
    sending.current = true; setError('')
    try { if (await connection.saveProfile(draft)) setDraft(null); else setError('No se pudo confirmar el cambio. Tu borrador sigue aquí para volver a intentarlo.') }
    finally { sending.current = false }
  }
  if (!draft) return <section className={s.intro} aria-label="Mi perfil visible"><h3>Hazlo tuyo</h3><p>Elige tu apodo, foto y portada. Se verán en la comunidad; tu nombre de inscripción se conserva en tu cuenta.</p><button type="button" className={c.primaryButton} disabled={connection.busy} onClick={() => { setError(''); setDraft({ displayName: profile.displayName, avatarColor: profile.avatarColor, revision: profile.revision }) }}>Editar mi perfil</button></section>
  return <form className={s.editor} aria-label="Editar mi perfil visible" onSubmit={event => { void submit(event) }} noValidate>
    <p id={id + '-help'}>Tu apodo aparecerá también en tus publicaciones anteriores. Evita teléfonos, correos y otros datos personales.</p>
    <fieldset disabled={busy}>
      <label htmlFor={id + '-name'}>Apodo en la comunidad</label><input id={id + '-name'} value={draft.displayName} maxLength={141} required autoComplete="nickname" aria-describedby={id + '-help'} onChange={event => setDraft({ ...draft, displayName: event.target.value })}/>
      {(['avatar', 'cover'] as const).map(kind => {
        const preview = draft[kind] === undefined ? profile[kind === 'avatar' ? 'avatarPath' : 'coverPath'] : draft[kind]
        return <section className={s.upload} key={kind} aria-label={kind === 'avatar' ? 'Foto de perfil' : 'Portada'}>
          <div className={kind === 'avatar' ? s.avatarPreview : s.coverPreview} style={kind === 'avatar' ? { background: draft.avatarColor } : undefined}>{preview ? <img src={preview} alt={kind === 'avatar' ? 'Vista previa de tu foto' : 'Vista previa de tu portada'}/> : <span aria-hidden="true">{kind === 'avatar' ? draft.displayName.trim().slice(0, 2).toUpperCase() : '✦ Tu próximo capítulo'}</span>}</div>
          <label htmlFor={id + '-' + kind}>{kind === 'avatar' ? 'Foto de perfil' : 'Portada de Mi espacio'}</label><small>{kind === 'avatar' ? 'Se recorta en un cuadrado para usarla como avatar.' : 'Formato panorámico; centra lo importante en tu imagen.'} JPEG/PNG · hasta 3 MB.</small>
          <input id={id + '-' + kind} type="file" accept="image/jpeg,image/png" onChange={event => { pick(kind, event.target.files?.[0]); event.target.value = '' }}/>
          {preview && <button type="button" onClick={() => setDraft({ ...draft, [kind]: null })}>{kind === 'avatar' ? 'Quitar foto de perfil' : 'Quitar portada'}</button>}
        </section>
      })}
      <label htmlFor={id + '-color'}>Color de tu avatar sin foto</label><select id={id + '-color'} value={draft.avatarColor} onChange={event => setDraft({ ...draft, avatarColor: event.target.value })}>{!avatarColors.some(color => color.value === draft.avatarColor) && <option value={draft.avatarColor}>Color actual</option>}{avatarColors.map(color => <option key={color.id} value={color.value}>{color.label}</option>)}</select>
      {(error || changed || connection.error) && <p role="alert" className={c.fieldError}>{connection.error || error || 'Tu perfil cambió en otra ventana. Carga el perfil actual antes de guardar.'}</p>}
      {loading && <p role="status">Preparando imagen…</p>}
      <div className={s.actions}><button type="submit" disabled={changed} className={c.primaryButton}>{connection.busy ? 'Guardando…' : 'Guardar mi perfil'}</button><button type="button" onClick={() => setDraft(null)}>Cancelar</button>{changed && <button type="button" onClick={async () => { setLoading(true); try { await connection.refresh(); setDraft(null); setError('') } finally { setLoading(false) } }}>Cargar perfil actual y descartar borrador</button>}</div>
    </fieldset>
  </form>
}
