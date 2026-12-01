import { LearningArtwork } from '../../community/achievements/LearningArtwork'
import { audiences, programs } from '../data/content'
import { caiLife } from '../data/photos'
import s from '../landing.module.css'
import { cx } from '../utils'
import { CardCarousel } from './CardCarousel'
import { ButtonLink, ContentNote, Icon } from './ui'

export function CaiLifeSection() {
  return (
    <section className={cx(s.testimonials, s.life)} id="alumnos" aria-labelledby="cai-life-title">
      <div className={s.container}>
        <h2 className={s['section-title']} id="cai-life-title" data-reveal>Así se aprende en CAI</h2>
        <ContentNote>Fotografías oficiales del aula y la práctica en línea. Las convivencias y celebraciones están en la comunidad privada.</ContentNote>
        <CardCarousel label="Vida en CAI" kind="testimonials">
          {caiLife.map(({ title, text, image, alt, width, height }) => <figure className={s['t-card']} key={title} data-reveal>
            <img src={image} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
            <div className={s['t-card__body']}><figcaption>{title}<small>{text}</small></figcaption></div>
          </figure>)}
        </CardCarousel>
      </div>
    </section>
  )
}

export function AudienceSection() {
  return (
    <section className={s.feature} aria-labelledby="audience-title">
      <div className={cx(s.container, s.feature__grid)}>
        <div className={s.feature__text} data-reveal>
          <span className={s.eyebrow}>A tu manera</span>
          <h2 id="audience-title">Encuentra lo que te mueve a aprender.</h2>
          <p>Una actividad diaria, una historia que te gustó o una conversación con tus compañeros. Hay muchas formas de seguir cerca del inglés.</p>
          <ContentNote>Tus logros pueden permanecer privados. Tú decides cuáles compartir.</ContentNote>
          <ButtonLink href="#programas">Descubre ideas</ButtonLink>
        </div>
        <ul className={s.audiences} data-reveal>
          {audiences.map(({ icon, title, range, text }) => (
            <li key={title} className={s.audience}>
              <span className={s.icon}><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p className={s.audience__range}>{range}</p>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function TrialClassSection() {
  return (
    <section className={s.cta} aria-labelledby="trial-title">
      <div className={s.container}><div className={s.cta__panel} data-reveal>
        <h2 id="trial-title">¿Listo para empezar a hablar inglés?</h2>
        <p>Pregunta a coordinación por las opciones de CAI y encuentra tu siguiente paso.</p>
        <ButtonLink href="#contacto" variant="white" large>Pedir información <Icon name="arrow" size={18} /></ButtonLink>
        <ContentNote light>Cursos, horarios y condiciones se confirman directamente con CAI. No se reservan clases ni se reciben pagos desde aquí.</ContentNote>
      </div></div>
    </section>
  )
}

export function ProgramsSection() {
  return (
    <section className={s.programs} id="programas" aria-labelledby="programs-title">
      <div className={s.container}>
        <h2 className={cx(s['section-title'], s['section-title--left'])} id="programs-title" data-reveal>Tu próxima idea para practicar</h2>
        <p className={s.lead}>Elige algo que disfrutes y conviértelo en un aprendizaje.</p>
        <ContentNote>Estas son las tres rutas disponibles en Logros dentro de la comunidad.</ContentNote>
        <CardCarousel label="Ideas para practicar inglés" kind="programs">
          {programs.map(({ id, title, audience, text, details }) => (
            <article className={cx(s['p-card'], s[`route-${id}`])} key={id} data-reveal>
              <div className={s.routeArt}><LearningArtwork category={id === 'reading' ? 'reading' : id === 'music' ? 'music' : 'screen'} /></div>
              <span className={s.routeEyebrow}>{title}</span>
              <h3>{id === 'reading' ? 'Lectura' : id === 'music' ? 'Música' : 'Cine y series'}</h3>
              <span className={s['sr-only']}>{audience}</span>
              <p>{text}</p>
              <ul>{details.map((detail) => <li key={detail}><Icon name="check" size={16} />{detail}</li>)}</ul>
              <ButtonLink href="/community" variant="light">Ir a la comunidad <Icon name="arrow" size={16} /></ButtonLink>
            </article>
          ))}
        </CardCarousel>
      </div>
    </section>
  )
}
