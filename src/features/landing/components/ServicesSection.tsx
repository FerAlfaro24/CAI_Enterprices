import emblem from '../../../assets/cai/logo-cai-emblema.svg'
import { services } from '../data/content'
import s from '../landing.module.css'
import { cx } from '../utils'
import { ButtonLink, ContentNote, Icon } from './ui'

function LearningPreview() {
  return (
    <div className={s.mock} aria-label="Ejemplo ilustrativo de una práctica de inglés; no muestra resultados de un alumno">
      <div className={s.mock__head}><span className={s.mock__logo}><img src={emblem} alt="" width="30" height="30" /></span><h3>Mi progreso</h3></div>
      <ContentNote light>Una idea de lo que puedes practicar. Tus resultados aparecen dentro de tu cuenta.</ContentNote>
      <div className={s.mock__body}>
        <div className={s.mock__row}>
          <div className={s.ring}><span>3</span></div>
          <div><p className={s.mock__label}>Cada día, algo nuevo</p><p className={s.mock__title}>Tu práctica de inglés</p><div className={s.chips}><span className={cx(s.chip, s['chip--ok'])}>Gramática</span><span className={cx(s.chip, s['chip--ok'])}>Vocabulario</span><span className={s.chip}>Vida diaria</span></div></div>
        </div>
        <div className={s.mock__card}><p className={s.mock__label}>Una idea para tu próximo logro</p><p className={s.mock__title}>Una canción. Una frase nueva.</p><p className={s.mock__meta}>Escucha, descubre y cuenta lo que aprendiste.</p></div>
        <div className={s.mock__card}><p className={s.mock__label}>Práctica ilustrativa</p><p className={s.mock__q}>“I ____ to London last summer.”</p><div className={s.mock__answers}><span className={cx(s.ans, s['ans--bad'])}>✕ go</span><span className={cx(s.ans, s['ans--good'])}>✓ went</span></div></div>
      </div>
    </div>
  )
}

export function ServicesSection() {
  return (
    <section className={s.feature} id="servicios" aria-labelledby="services-title">
      <div className={cx(s.container, s.feature__grid, s['feature__grid--reverse'])}>
        <div className={s.feature__media} data-reveal><LearningPreview /></div>
        <div className={s.feature__text} data-reveal>
          <span className={s.eyebrow}>Aprender en comunidad</span>
          <h2 id="services-title">Dale un lugar a lo que aprendes.</h2>
          <p>Practica con curiosidad, guarda tus descubrimientos y encuentra inspiración en tus compañeros.</p>
          <ContentNote>Estas herramientas están disponibles dentro de la comunidad de alumnos.</ContentNote>
          <ul className={s['icon-list']}>{services.map(({ icon, title, text }) => <li key={title}><span className={s.icon}><Icon name={icon} /></span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul>
          <ButtonLink href="/community">Conoce la comunidad</ButtonLink>
        </div>
      </div>
    </section>
  )
}
