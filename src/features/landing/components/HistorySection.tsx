import { photos } from '../data/photos'
import emblem from '../../../assets/cai/logo-cai-emblema.svg'
import { milestones } from '../data/content'
import s from '../landing.module.css'
import { cx } from '../utils'
import { ButtonLink, ContentNote } from './ui'

export function HistorySection() {
  return (
    <section className={s.feature} id="trayectoria" aria-labelledby="history-title">
      <div className={cx(s.container, s.feature__grid)}>
        <div className={s.feature__text} data-reveal>
          <span className={s.eyebrow}>Tu camino en CAI</span>
          <h2 id="history-title">Aprender también es compartir el camino.</h2>
          <ContentNote>Tu cuenta es personal. El acceso a la comunidad requiere aprobación de coordinación.</ContentNote>
          <p>Un espacio para reunir tus aprendizajes, descubrir lo que comparten tus compañeros y seguir practicando entre encuentros.</p>
          <ol className={s.timeline}>{milestones.map(({ year, text }) => <li key={year}><b>{year}</b> {text}</li>)}</ol>
          <ButtonLink href="#contacto">Conoce CAI</ButtonLink>
        </div>
        <div className={s.feature__media} data-reveal>
          <div className={cx(s['media-card'], s['media-card--blue'])}>
            <img src={photos.meeting} alt="Personas trabajando con sus materiales en el aula de CAI." width="1080" height="720" loading="lazy" decoding="async" />
            <div className={s.seal}><img src={emblem} alt="CAI" width="150" height="140" /><span>Aprender y compartir</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}
