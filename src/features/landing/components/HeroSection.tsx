import { ArrowDown, BookOpen, MessageCircle, Sparkles } from 'lucide-react'
import { commercialNotice } from '../data/content'
import { photos } from '../data/photos'
import { ButtonLink, Icon } from './ui'
import v from '../landingHero.module.css'

export function HeroSection() {
  return (
    <section className={v.hero} aria-labelledby="hero-title">
      <div className={v.scene}>
        <div className={v.copy}>
          <span className={v.eyebrow}><Sparkles size={16} aria-hidden="true" />EL INGLÉS NOS CONECTA</span>
          <h1 id="hero-title" data-hero-title>Habla inglés con <span>confianza</span>{' '}<small>y abre nuevas oportunidades.</small></h1>
          <p className={v.intro}>Descubre un espacio para practicar, compartir tus avances y seguir conectado con CAI. Cada pequeño paso puede ser el comienzo de algo nuevo.</p>
          <div className={v.actions}>
            <ButtonLink href="/login" large>Entrar a la comunidad <Icon name="arrow" size={18} /></ButtonLink>
            <a href="#trayectoria" className={v.discover}>Conoce CAI <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <p className={v.accessNote}>{commercialNotice}</p>
        </div>
        <div className={v.collage}>
          <span className={v.orbit} aria-hidden="true" />
          <figure className={v.mainPhoto}>
            <img src={photos.hero} alt="Una actividad de inglés junto al pizarrón del aula de CAI." width="1080" height="1080" fetchPriority="high" />
          </figure>
          <figure className={v.smallPhoto}>
            <img src={photos.meeting} alt="Alumnos trabajando con sus materiales en el aula de CAI." width="1080" height="720" />
            <figcaption>Conoce CAI desde dentro</figcaption>
          </figure>
          <span className={v.sticker}><MessageCircle size={20} aria-hidden="true" /><span>Cada avance cuenta.<strong>Comparte tu camino.</strong></span></span>
          <span className={v.bookSticker} aria-hidden="true"><BookOpen size={25} /></span>
          <svg className={v.sparks} viewBox="0 0 60 64" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" aria-hidden="true"><path d="m16 39-9-5m25-12-6-15m20 29 9-12" /></svg>
          <small className={v.photoNote}>Fotografías oficiales de CAI.</small>
        </div>
      </div>
    </section>
  )
}
