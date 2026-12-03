import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, CircleAlert, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { localApi, studentApi, type LocalUser } from '../features/local-access/api'
import { GoogleSignInButton } from '../features/local-access/GoogleSignInButton'
import s from '../features/login/login.module.css'
import { AccessFrame } from '../features/login/AccessFrame'

export function LoginPage({ admin=false,onAdminLogin,message }: {admin?:boolean;onAdminLogin?:(user:LocalUser)=>void;message?:string}) {
  const navigate = useNavigate()
  const form = useRef<HTMLFormElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [busy,setBusy]=useState(false),[error,setError]=useState('')

  useEffect(() => {
    document.title = admin ? 'Acceso de administración · CAI' : 'Acceso de alumnos · CAI'
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [admin])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if(busy)return
    const data=new FormData(event.currentTarget)
    setBusy(true);setError('')
    try {
      if(admin) {const {user}=await localApi.login(String(data.get('email')),String(data.get('password')));form.current?.reset();onAdminLogin?.(user)}
      else {await studentApi.login(String(data.get('email')),String(data.get('password')));form.current?.reset();navigate('/community')}
    }catch(error){setError(error instanceof Error?error.message:'No pudimos iniciar sesión.')}
    finally{setBusy(false)}
  }

  return <AccessFrame>
          <span className={s.kicker}>{admin?'ADMINISTRACIÓN CAI':'TU ESPACIO CAI'}</span>
          <h1 ref={heading} tabIndex={-1}>Qué gusto verte<br />de nuevo.</h1>
          <p className={s.lead}>Entra y sigue compartiendo tu camino.</p>
          <p className={s.notice} id="login-demo-notice"><ShieldCheck size={20} aria-hidden="true" /><span><strong>{admin ? 'Administración CAI' : 'Comunidad CAI'}</strong>{admin ? 'Acceso para el equipo de coordinación.' : 'Entra con tu cuenta aprobada para seguir aprendiendo y compartiendo.'}</span></p>
          {!admin && <GoogleSignInButton />}
          {message && <p role="status">{message}</p>}
          <form ref={form} onSubmit={(event)=>{void submit(event)}} aria-busy={busy} aria-label={admin?'Acceso de administración':'Acceso de alumnos'} aria-describedby="login-demo-notice">
            <label htmlFor="login-email">Correo electrónico</label>
            <input id="login-email" name="email" type="email" placeholder="tu.nombre@example.com" autoComplete="off" required maxLength={160} aria-describedby={error ? 'login-error' : undefined} />
            <label htmlFor="login-password">Contraseña</label>
            <div className={s.password}>
              <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="off" placeholder="Tu contraseña" required maxLength={128} aria-describedby={error ? 'login-error' : undefined} />
              <button type="button" className={s.reveal} onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={showPassword} aria-controls="login-password">{showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}</button>
            </div>
            {error && <div id="login-error" role="alert" className={s.loginError}><CircleAlert size={21} aria-hidden="true" /><div><strong>No pudimos iniciar sesión</strong><p>{error}</p></div></div>}
            <button type="submit" className={s.primary} disabled={busy}>{busy?'Entrando…':admin?'Entrar al panel':'Entrar a mi espacio'} <ArrowRight size={18} aria-hidden="true" /></button>
          </form>
          {!admin && <><p className={s.signup}>¿Es tu primera visita? <Link to="/registro">Solicita tu acceso</Link></p><p className={s.footnote}><Link to="/recuperar-acceso">Olvidé mi contraseña</Link></p></>}
          {admin&&<p className={s.footnote}><Link to="/recuperar-acceso-administrativo">Olvidé mi contraseña</Link></p>}
          <p className={s.footnote}><Link to={admin?'/login':'/admin'}>{admin?'Acceso de alumnos':'Acceso de administración'}</Link></p>
  </AccessFrame>
}
