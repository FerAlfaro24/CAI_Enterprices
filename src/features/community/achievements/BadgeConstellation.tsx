import { Check, LockKeyhole, Sparkles } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import type { CommunityConnection } from '../connection'
import { BadgeArtwork } from './BadgeArtwork'
import { constellationProgress } from './constellations'
import s from './constellation.module.css'

export function BadgeConstellation({ connection }: { connection: CommunityConnection }) {
  const reduced = useReducedMotion()
  const { earned, current, rank, earnedCount, complete } = constellationProgress(connection.badges.grants)
  const stars = current.badges.map(id => connection.badges.catalog.find(badge => badge.id === id)).filter(badge => badge !== undefined)
  return <section className={s.constellation} aria-label="Mi constelación de insignias">
    <header><div><span>TU RANGO · {rank.toLocaleUpperCase('es-MX')}</span><h2>{current.title}<Sparkles size={28} aria-hidden="true" /></h2><p>{complete ? 'Completaste todas las constelaciones disponibles. Tu recorrido sigue en cada logro.' : `Completa estas ${current.badges.length} insignias para alcanzar el rango ${current.rank}${current.id === 'great-orbit' ? ' y completar tu recorrido.' : ' y descubrir tu siguiente constelación.'}`}</p></div><strong className={s.counter}>{earnedCount}<small>de {current.badges.length} estrellas</small></strong></header>
    <progress value={earnedCount} max={current.badges.length} aria-label={`Progreso de ${current.title}`} />
    <div className={s.map}><svg viewBox="0 0 900 250" preserveAspectRatio="none" aria-hidden="true"><path d="M120 60 Q320 30 450 70 T780 70 Q700 200 450 180 T120 190" /></svg>
      <ol>{stars.map(badge => { const unlocked = earned.has(badge.id); return <m.li key={badge.id} data-earned={unlocked} whileHover={reduced ? undefined : { y: -4, rotate: 2 }}><span className={s.sticker}><BadgeArtwork badgeId={badge.id} symbol={badge.symbol} /></span><strong>{badge.title}</strong><span className={s.state}>{unlocked ? <><Check size={14} aria-hidden="true" /> Conseguida</> : <><LockKeyhole size={12} aria-hidden="true" /> {Math.min(badge.progress, badge.target)}/{badge.target}</>}</span><details><summary>Cómo conseguirla</summary><p>{badge.description}</p></details></m.li> })}</ol>
    </div>
    <footer>18 insignias forman tu recorrido. Las 3 distinciones de coordinación son especiales y no bloquean tu avance. Las que ya ganaste cuentan. Solo ves la constelación actual; los premios y descuentos los define y entrega coordinación.</footer>
  </section>
}
