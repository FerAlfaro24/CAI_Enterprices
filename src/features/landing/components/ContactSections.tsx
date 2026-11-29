import { photos } from '../data/photos'
import { Link } from 'react-router'
import { faqs } from '../data/content'
import s from '../landing.module.css'
import { cx } from '../utils'
import { DemoForm } from './DemoForm'
import { ContentNote, Icon } from './ui'

export function PlatformPreviewSection() {
  return (
    <section className={s.band} id="plataforma" aria-labelledby="platform-title">
      <div className={cx(s.container, s.feature__grid)}>
        <div className={s.feature__text} data-reveal>
          <span className={s.badge}>CAI Community</span>
          <h2 id="platform-title">Tu comunidad, también en línea.</h2>
          <p>Continúa tu camino con tres retos diarios, logros personales, publicaciones y fotografías compartidas. Descubre qué están aprendiendo tus compañeros y celebra sus avances.</p>
          <ContentNote>Un espacio privado para alumnos aprobados. No sustituye tus clases ni ofrece cursos en vídeo o clases en vivo.</ContentNote>
          <p><Link className={s['demo-link']} to="/community">Entrar a la comunidad de alumnos →</Link></p>
          <p><Link className={s['demo-link']} to="/registro">¿Ya eres alumno? Solicita tu acceso →</Link></p>
        </div>
        <div className={s.feature__media} data-reveal><div className={s['media-card']}>
          <img src={photos.online} alt="Práctica en línea en CAI con computadora, videollamada y materiales de estudio." width="972" height="720" loading="lazy" decoding="async" />
          <svg className={cx(s.doodle, s['doodle--tl'])} viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" aria-hidden="true"><path d="M20 20l60 70M45 15l55 60" /></svg>
        </div></div>
      </div>
    </section>
  )
}

export function FaqSection() {
  return (
    <section className={s.faq} id="faq" aria-labelledby="faq-title">
      <div className={cx(s.container, s.faq__grid)}>
        <div className={s.faq__intro}>
          <span className={s.eyebrow}>Preguntas frecuentes</span>
          <h2 id="faq-title">Resolvemos tus dudas</h2>
          <p>Lo que necesitas saber para solicitar acceso y participar en la comunidad.</p>
          <div className={s.faq__help}><span className={s.icon}><Icon name="chat" /></span><div><h3>¿Necesitas ayuda?</h3><p>Envía tu consulta para que coordinación pueda atenderla.</p><a href="#contacto" className={s.faq__link}>Contactar con CAI <Icon name="arrow" size={16} /></a></div></div>
        </div>
        <div className={s.faq__list} data-reveal>
          {faqs.map(({ question, answer }, index) => (
            <details name="cai-landing-faq" key={question} open={index === 0}>
              <summary>{question}</summary><div className={s.faq__answer}><p>{answer}</p></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ContactSection() {
  return (
    <section className={s.contact} id="contacto" aria-labelledby="contact-title">
      <div className={cx(s.container, s.contact__grid)}>
        <div>
          <span className={s.eyebrow}>Da el primer paso</span>
          <h2 id="contact-title">Hablemos de tu siguiente paso.</h2>
          <p>Solicita información sobre CAI o ayuda con tu acceso. Deja un correo o teléfono donde coordinación pueda contactarte.</p>
          <ul className={s.contact__info}>
            <li><b>Información:</b> Cursos, horarios y condiciones de inscripción.</li>
            <li><b>Comunidad:</b> Solicitudes y ayuda con tu acceso.</li>
          </ul>
          <ContentNote>Tu consulta se guarda para coordinación. El formulario no reserva clases ni envía un correo automático.</ContentNote>
          <Link className={s['demo-link']} to="/community">Entrar a la comunidad de alumnos →</Link>
          <Link className={s['demo-link']} to="/registro">¿Ya eres alumno? Solicita tu acceso →</Link>
        </div>
        <DemoForm variant="contact" />
      </div>
    </section>
  )
}
