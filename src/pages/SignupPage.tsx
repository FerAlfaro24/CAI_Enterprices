import { DemoStoreProvider } from '../app/DemoStoreProvider'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowUpRight, BookOpen, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react'
import { ThemeSelector } from '../components/ThemeSelector'
import emblem from '../assets/cai/logo-cai-blanco.svg'
import { PrototypeNotice } from '../components/PrototypeNotice'
import { SignupForm, type GoogleSignup } from '../features/signup/SignupForm'
import { GoogleSignInButton } from '../features/local-access/GoogleSignInButton'
import { googleApi } from '../features/local-access/api'
import s from '../features/signup/signup.module.css'

const benefits = [
  { title: 'Aprende a tu manera', text: 'Dale un lugar a cada pequeño avance.' },
  { title: 'Encuentra a tu gente', text: 'Comparte experiencias con tu comunidad.' },
]

export function SignupPage({ local: localOption = false, google }: { local?: boolean; google?: GoogleSignup }) {
  const local = localOption || Boolean(google)
  useEffect(() => { document.title = 'Solicitar acceso · Comunidad CAI' }, [])

  return (
    <DemoStoreProvider>
    <div className={s.page}>
      <a className={s['skip-link']} href="#signup-content">Saltar al formulario</a>
      {!local && <PrototypeNotice />}
      <div className={s.layout}>
        <aside className={s.aside} aria-label="Sobre la comunidad CAI">
          <Link to="/" className={s.brand}>
            <img src={emblem} alt="" width="44" height="41" />
            <span>CAI <small>EL INGLÉS NOS CONECTA</small></span>
          </Link>
          <div className={s['aside-body']}>
            <span className={s.eyebrow}><Sparkles size={14} aria-hidden="true" /> AQUÍ EMPIEZA ALGO BUENO</span>
            <h1><span>Aprende.</span><span>Comparte.</span><em>Conecta.</em></h1>
            <p>Un idioma abre puertas.<br />Una comunidad te acompaña a cruzarlas.</p>
            <div className={s.communityArt} aria-hidden="true">
              <span className={s.artOrbit} />
              <div className={s.artCard}><span>THE COMMUNITY EDITION</span><strong>Hello,<br /><em>CAI.</em></strong><div>Tu próxima historia empieza aquí. <ArrowUpRight size={22} /></div></div>
              <span className={s.artBubble}><MessageCircle size={32} /><span>¡Qué gusto verte!</span></span>
              <span className={s.artStar}><Sparkles size={28} /></span>
              <span className={s.artBook}><BookOpen size={25} /></span>
            </div>
            <ul className={s.benefits}>
              {benefits.map(({ title, text }) => (
                <li key={title}><strong>{title}</strong><span>{text}</span></li>
              ))}
            </ul>
          </div>
          <p className={s['aside-note']}><ShieldCheck size={18} aria-hidden="true" />{local ? 'Una comunidad para alumnos aprobados por CAI.' : 'Prototipo: utiliza únicamente datos ficticios.'}</p>
        </aside>

        <main id="signup-content" tabIndex={-1} className={s.main}>
          <div className={s.topline}>
            <Link to="/" className={s.backLink}><ArrowLeft size={16} aria-hidden="true" /> Volver al sitio</Link>
            <div className={s.topActions}><ThemeSelector /><Link to="/login" className={s.loginLink}>{local ? 'Ya tengo cuenta' : 'Entrar · Demo'} <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
          </div>
          <div className={s.card}>
            <header className={s.welcome}><span className={s.welcomeLabel}>COMUNIDAD CAI</span><h2>Tu lugar está aquí<span>.</span></h2><p>Cuéntanos un poco de ti. Coordinación revisará tu solicitud antes de activar tu acceso.</p></header>
            {local && !google && <div className={s.googleEntry}><GoogleSignInButton /></div>}
            {google && <div className={s.verifiedAccount}><ShieldCheck size={20} aria-hidden="true" /><div><strong>Cuenta de Google verificada</strong><span>{google.email}</span></div><button type="button" className={s.link} onClick={() => { void googleApi.logout().then(() => window.location.assign('/login')).catch(() => window.location.assign('/solicitud-google')) }}>Cambiar</button></div>}
            <SignupForm local={local} google={google} />
          </div>
        </main>
      </div>
    </div>
    </DemoStoreProvider>
  )
}
