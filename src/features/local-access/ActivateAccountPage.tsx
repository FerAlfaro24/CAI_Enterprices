import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Check, Eye, EyeOff, X } from 'lucide-react'
import { isValidStudentPassword, studentPasswordHint, studentPasswordPolicy } from '../../../shared/student-password'
import { adminPasswordHint, adminPasswordPolicy, isValidAdminPassword } from '../../../shared/admin-password'
import { AccessFrame } from '../login/AccessFrame'
import { adminRecoveryApi, adminTeamApi, ApiError, googleApi, studentApi } from './api'
import s from '../login/login.module.css'

export function ActivateAccountPage({ recovery = false, admin = false, adminActivation=false }: { recovery?: boolean; admin?:boolean; adminActivation?:boolean }) {
  const { hash } = useLocation()
  const token = new URLSearchParams(hash.slice(1)).get('token') ?? ''
  // Un enlace nuevo en la misma pestaña reinicia el formulario y descarta el token anterior.
  return <ActivationForm key={hash} token={token} recovery={recovery} admin={admin||adminActivation} adminActivation={adminActivation} />
}

export function GooglePasswordSetupPage() {
  return <ActivationForm token="" recovery={false} admin={false} adminActivation={false} googleSetup />
}

function ActivationForm({ token, recovery, admin, adminActivation, googleSetup = false }: { token: string; recovery: boolean; admin:boolean; adminActivation:boolean; googleSetup?:boolean }) {
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const [password, setPassword] = useState(''), [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false), [showConfirm, setShowConfirm] = useState(false)
  const minimum = admin ? adminPasswordPolicy.minLength : studentPasswordPolicy.minLength
  const matches = password === confirm
  const passwordHint = admin ? adminPasswordHint : studentPasswordHint
  const clearPasswords = () => { setPassword(''); setConfirm(''); setShowPassword(false); setShowConfirm(false) }
  const [uncertain,setUncertain]=useState(false)
  const sending=useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (done) heading.current?.focus() }, [done])
  useEffect(() => {
    document.title = googleSetup ? 'Crea tu contraseña de CAI' : adminActivation ? 'Activar cuenta administrativa · CAI' : admin ? 'Recuperar contraseña administrativa · CAI' : recovery ? 'Cambiar contraseña · CAI' : 'Activa tu acceso · CAI'
    // No conservar el enlace privado en la barra ni en el historial de esta página.
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }, [recovery,admin,adminActivation,googleSetup])
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const valid = admin ? isValidAdminPassword(password) : isValidStudentPassword(password)
    if (!valid) { setError(passwordHint); return }
    if (password !== confirm) { setError('Las contraseñas no coinciden.'); return }
    sending.current=true;setBusy(true); setError('')
    try {
      if (googleSetup) { await googleApi.createPassword(password, confirm); form.reset(); clearPasswords(); window.location.assign('/community'); return }
      await (adminActivation ? adminTeamApi.activate : admin ? adminRecoveryApi.reset : recovery ? studentApi.resetPassword : studentApi.activate)(token, password, confirm); form.reset(); clearPasswords(); setDone(true) }
    catch (error) {
      if ((admin || googleSetup) && error instanceof ApiError && (error.status===0 || error.status>=500 || (error.status>=200 && error.status<300))) {form.reset();clearPasswords();setUncertain(true)}
      else setError(error instanceof Error ? error.message : 'No se pudo activar la cuenta.')
    }
    finally { sending.current=false;setBusy(false) }
  }
  return (
    <AccessFrame>
        <span className={s.kicker}>{admin?'ADMINISTRACIÓN CAI':'TU ESPACIO CAI'}</span>
        <h1 ref={heading} tabIndex={-1}>{done ? recovery ? 'Contraseña actualizada' : 'Tu acceso está listo' : recovery ? 'Elige tu nueva contraseña' : googleSetup ? 'Crea tu contraseña de CAI' : 'Activa tu acceso'}</h1>
        <p className={s.notice}>{googleSetup ? 'Antes de entrar a la comunidad, crea tu contraseña de CAI. Después podrás entrar con Google o con tu correo y contraseña.' : 'Elige una contraseña exclusiva para CAI. No escribas aquí tu contraseña de Google.'}</p>
        {uncertain ? <>
          <p role="status">No pudimos confirmar el resultado. Por seguridad retiramos el formulario. Prueba entrar con la nueva contraseña; si no funciona, solicita otro enlace. No se reintentó el cambio automáticamente.</p>
          <Link className={s.primary} to={googleSetup ? '/solicitud-google' : '/admin'}>{googleSetup ? 'Consultar mi acceso' : 'Volver al acceso administrativo'}</Link>
          {googleSetup ? null : adminActivation ? <p className={s.signup}>Si no puedes entrar, pide otra invitación al administrador.</p> : <p className={s.signup}><Link to="/recuperar-acceso-administrativo">Solicitar otro enlace</Link></p>}
        </> : done ? <>
          <p role="status">{adminActivation ? 'Tu cuenta administrativa quedó activada. Entra con el correo de la invitación y tu nueva contraseña.' : recovery ? 'Cerramos las sesiones anteriores. Vuelve a entrar con tu nueva contraseña.' : 'Tu cuenta quedó activada. Ya puedes entrar con el correo de tu solicitud y la contraseña que elegiste.'}</p>
          <Link className={s.primary} to={admin?'/admin':'/login'}>{admin?'Entrar al panel':'Entrar a mi espacio'}</Link>
        </> : !googleSetup && !/^[a-f0-9]{64}$/.test(token) ? <>
          <p role="alert">Necesitas un enlace {recovery ? 'de recuperación' : 'de activación'} válido. Pídeselo a coordinación de CAI.</p>
          <Link to={adminActivation?'/admin':admin?'/recuperar-acceso-administrativo':'/login'}>{adminActivation?'Volver al acceso administrativo':admin?'Solicitar otro enlace':'Volver al acceso de alumnos'}</Link>
        </> : <form aria-label={googleSetup ? 'Crear contraseña de CAI' : adminActivation?'Activar cuenta administrativa':admin?'Recuperar contraseña administrativa':recovery ? "Cambiar contraseña de alumno" : "Activar cuenta de alumno"} onSubmit={(event) => { void submit(event) }} aria-busy={busy}>
          <p className={s.lead} id="activation-password-help">{passwordHint}</p>
          <label htmlFor="activation-password">Nueva contraseña</label>
          <div className={s.password}>
            <input id="activation-password" name="password" type={showPassword ? 'text' : 'password'} disabled={busy} autoComplete="new-password" minLength={minimum} maxLength={studentPasswordPolicy.maxLength} required value={password} aria-describedby="activation-password-help" onChange={event => { setPassword(event.target.value); setError('') }} />
            <button type="button" className={s.reveal} disabled={busy} aria-label={showPassword ? 'Ocultar nueva contraseña' : 'Mostrar nueva contraseña'} aria-pressed={showPassword} aria-controls="activation-password" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}</button>
          </div>
          <label htmlFor="activation-confirm">Confirma tu contraseña</label>
          <div className={s.password}>
            <input id="activation-confirm" name="confirm" type={showConfirm ? 'text' : 'password'} disabled={busy} autoComplete="new-password" minLength={minimum} maxLength={studentPasswordPolicy.maxLength} required value={confirm} aria-invalid={confirm.length > 0 && !matches ? true : undefined} aria-describedby="activation-password-match" onChange={event => { setConfirm(event.target.value); setError('') }} />
            <button type="button" className={s.reveal} disabled={busy} aria-label={showConfirm ? 'Ocultar confirmación' : 'Mostrar confirmación'} aria-pressed={showConfirm} aria-controls="activation-confirm" onClick={() => setShowConfirm(!showConfirm)}>{showConfirm ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}</button>
          </div>
          <p id="activation-password-match" role="status" className={s.passwordMatch} data-matches={confirm.length > 0 ? matches : undefined}>{confirm.length > 0 && <>{matches ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}{matches ? 'Las contraseñas coinciden.' : 'Las contraseñas todavía no coinciden.'}</>}</p>
          {error && <p role="alert">{error}</p>}
          <button className={s.primary} type="submit" disabled={busy}>{busy ? 'Guardando…' : googleSetup ? 'Crear contraseña y entrar' : recovery ? 'Guardar nueva contraseña' : 'Activar mi cuenta'}</button>
        </form>}
    </AccessFrame>
  )
}
