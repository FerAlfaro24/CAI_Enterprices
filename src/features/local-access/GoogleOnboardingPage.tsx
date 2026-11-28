import { GooglePasswordSetupPage } from './ActivateAccountPage'
import { ArrowLeft, Check, Clock3, LogOut, Mail } from 'lucide-react'
import { requestReceiptMessage } from './requestReceiptMessage'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { GoogleState } from '../../../server/contracts'
import { SignupPage } from '../../pages/SignupPage'
import { googleApi } from './api'
import { GoogleSignInButton } from './GoogleSignInButton'
import s from '../login/login.module.css'
import g from './google.module.css'

export function GoogleOnboardingPage() {
  const [state, setState] = useState<GoogleState | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const refresh = () => googleApi.session().then((next) => { setState(next); setError('') }).catch((error: unknown) => setError(error instanceof Error ? error.message : 'No pudimos consultar tu solicitud.'))
  useEffect(() => { document.title = 'Tu solicitud · CAI'; void refresh() }, [])
  const enter = async () => {
    setBusy(true); setError('')
    try { const { destination } = await googleApi.enter(); window.location.assign(destination) }
    catch (error) { setError(error instanceof Error ? error.message : 'No pudimos abrir tu espacio.'); setBusy(false) }
  }
  const logout = async () => {
    setBusy(true); setError('')
    try { await googleApi.logout(); window.location.assign('/login') }
    catch (error) { setError(error instanceof Error ? error.message : 'No pudimos cerrar la sesión.'); setBusy(false) }
  }
  if (state?.status === 'password-required') return <GooglePasswordSetupPage />
  if (state?.status === 'profile') return <SignupPage google={{ email: state.email, onSubmitted: () => { void refresh() } }} />
  if (state?.status === 'pending') return (
    <main className={g.reviewPage}>
      <div className={g.reviewShell}>
        <Link to="/" className={g.back}><ArrowLeft size={17} aria-hidden="true" /> Volver al sitio</Link>
        <section className={g.reviewCard} aria-labelledby="review-title">
          <header className={g.reviewHeader}>
            <span className={g.reviewIcon}><Clock3 size={30} strokeWidth={1.7} aria-hidden="true" /></span>
            <p className={g.eyebrow}>TU SIGUIENTE PASO EN CAI</p>
            <h1 id="review-title">Tu solicitud está<br />en revisión</h1>
            <p className={g.reviewLead}>Gracias por dar el primer paso. Coordinación revisará tus datos para darte acceso a la comunidad.</p>
          </header>
          <div className={g.folio}><span>Tu folio de solicitud</span><strong>{state.requestId}</strong><span className={g.pending}>Pendiente de aprobación</span></div>
          <ol className={g.reviewSteps} aria-label="Pasos de tu solicitud">
            <li><span className={g.complete}><Check size={17} aria-hidden="true" /></span><div><h2>Solicitud recibida</h2><p>Tus datos están guardados. No necesitas enviarlos de nuevo.</p></div></li>
            <li aria-current="step"><span className={g.current}><Clock3 size={17} aria-hidden="true" /></span><div><h2>Revisión de coordinación</h2><p>CAI comprobará tu inscripción. Por ahora, no necesitas hacer nada más.</p></div></li>
            <li><span><Mail size={17} aria-hidden="true" /></span><div><h2>Activa tu acceso</h2><p>Cuando te aprueben, recibirás un correo para crear tu contraseña de CAI. Después podrás entrar también con Google.</p></div></li>
          </ol>
          <aside className={g.mailNote} aria-label="Confirmación por correo"><Mail size={18} aria-hidden="true" /><p role="status">{requestReceiptMessage(state.receiptEmail)}</p></aside>
          {error && <p role="alert" className={g.reviewError}>{error}</p>}
          <footer className={g.reviewFooter}><span>Conserva tu folio para cualquier consulta.</span><button type="button" disabled={busy} onClick={() => { void logout() }}><LogOut size={16} aria-hidden="true" />{busy ? 'Cerrando sesión…' : 'Cerrar sesión de CAI'}</button></footer>
        </section>
      </div>
    </main>
  )
  const title = !state ? 'Consultando tu solicitud…' : state.status === 'anonymous' ? 'Continúa con tu cuenta' : state.status === 'approved' ? '¡CAI aprobó tu solicitud!' : 'Consulta con coordinación'
  return (
    <main className={s.main} style={{ minHeight: '100dvh' }}>
      <div className={s.card}>
        <Link to="/">Volver al sitio</Link>
        <h1>{title}</h1>
        <p className={s.notice}>Google confirma tu cuenta. CAI revisa por separado tu inscripción y el acceso a la comunidad.</p>
        {state && 'requestId' in state && <p>Folio <strong>{state.requestId}</strong></p>}
        {state?.status === 'anonymous' && <><p>Usa la misma cuenta de Google con la que empezaste. Si aún no tienes solicitud, te pediremos tus datos.</p><GoogleSignInButton /><Link to="/login">Entrar con contraseña</Link></>}
        {(state?.status === 'rejected' || state?.status === 'suspended') && <p>El acceso todavía no está disponible. Contacta con CAI e indica tu folio para revisar tu situación.</p>}
        {state?.status === 'approved' && <p>Tus datos y tu contraseña de CAI están listos. Puedes entrar con Google o con tu correo y contraseña; ambas opciones abren la misma cuenta.</p>}
        {error && <p role="alert">{error}</p>}
        <div className={g.actions}>
          {state?.status === 'approved' && <button type="button" className={s.primary} disabled={busy} onClick={() => { void enter() }}>Entrar a mi espacio</button>}
          {state && state.status !== 'anonymous' && <button type="button" className={s.primary} disabled={busy} onClick={() => { void logout() }}>Cerrar sesión de CAI</button>}
        </div>
      </div>
    </main>
  )
}
