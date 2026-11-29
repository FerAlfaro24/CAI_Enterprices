import { certifications, statistics } from '../data/content'
import s from '../landing.module.css'
import { cx } from '../utils'
import { ContentNote } from './ui'

export function CertificationStrip() {
  return (
    <section className={s.trust} aria-label="Formas de aprender en comunidad">
      <div className={cx(s.container, s.trust__inner)}>
        <p>Aprende con lo que te gusta</p>
        <ul>{certifications.map((name) => <li key={name}>{name}</li>)}</ul>
      </div>
    </section>
  )
}

export function StatisticsSection() {
  return (
    <section className={s.statline} aria-labelledby="statistics-title">
      <div className={s.container}>
        <h2 id="statistics-title" data-reveal>Pequeños pasos. Muchas formas de avanzar.</h2>
        <div className={s.stats}>
          {statistics.map(({ value, suffix, label }) => (
            <div className={s.stat} key={label} data-reveal>
              <strong><span aria-hidden="true" data-count={value}>{value.toLocaleString('es-MX')}</span><span className={s['sr-only']}>{value.toLocaleString('es-MX')}</span></strong><span>{suffix}</span>
              <p>{label}</p>
            </div>
          ))}
        </div>
        <ContentNote light>Practica inglés, registra lo aprendido y celebra cada avance con la comunidad.</ContentNote>
      </div>
    </section>
  )
}
