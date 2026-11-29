import { LockKeyhole, Sparkles } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import type { CommunityConnection } from '../connection'
import { BadgeArtwork } from './BadgeArtwork'
import s from './constellation.module.css'

export function BadgeConstellation({ connection }: { connection: CommunityConnection }) {
  const reduced = useReducedMotion()
  const earned = new Set(connection.badges.grants.filter(grant => grant.status === 'active').map(grant => grant.badge.id))
  const stars = [...connection.badges.catalog].sort((a, b) => Number(earned.has(b.id)) - Number(earned.has(a.id))).slice(0, 6)
  return <m.section className={s.constellation} aria-label="Mi constelación de insignias" initial={{ opacity: 1 }} whileInView={{ y: 0 }} viewport={{ once: true }}>
    <header><div><span>PEQUEÑOS PASOS QUE BRILLAN</span><h2>Tu propia constelación.</h2><p>Cada insignia tiene sus propios requisitos. Las que ya ganaste brillan con tu historia.</p></div><Sparkles size={32} aria-hidden="true" /></header>
    <div className={s.map}><svg viewBox="0 0 900 250" preserveAspectRatio="none" aria-hidden="true"><path d="M120 60 Q320 30 450 70 T780 70 Q700 200 450 180 T120 190" /></svg>
      <ol>{stars.map(badge => { const unlocked = earned.has(badge.id); return <m.li key={badge.id} data-earned={unlocked} whileHover={reduced ? undefined : { y: -4, rotate: 2 }}><span className={s.sticker}><BadgeArtwork badgeId={badge.id} symbol={badge.symbol} /></span><strong>{badge.title}</strong><span className={s.state}>{unlocked ? '✦ Conseguida' : <><LockKeyhole size={12} aria-hidden="true" /> Por descubrir</>}</span></m.li> })}</ol>
    </div>
  </m.section>
}
