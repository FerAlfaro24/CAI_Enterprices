import { useId } from 'react'
import { m } from 'motion/react'
import { useCommunityDialog } from '../useCommunityDialog'
import { CelebrationBurst } from '../components/CelebrationBurst'
import { useCommunityReducedMotion } from '../components/useCommunityReducedMotion'
import s from './achievements.module.css'

export function RankCelebration({ rank, onClose, onExplore }: { rank: string; onClose: () => void; onExplore: () => void }) {
  const dialog = useCommunityDialog(), id = useId(), reduced = useCommunityReducedMotion()
  return <dialog ref={dialog} className={s.celebrationDialog} aria-labelledby={id} onCancel={event => { event.preventDefault(); onClose() }}>
    <CelebrationBurst />
    <button type="button" className={s.celebrationClose} aria-label="Cerrar celebración de rango" onClick={onClose}>✕</button>
    <span className={s.celebrationEyebrow}>TU CIELO SIGUE CRECIENDO</span>
    <m.div className={s.rankStar} aria-hidden="true" initial={{ scale: reduced ? 1 : .5, rotate: reduced ? 0 : -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', duration: .65 }}>✦</m.div>
    <p className={s.celebrationLabel}>¡Nuevo rango!</p><h2 id={id}>{rank}</h2>
    <p>Completaste una constelación. Cada insignia cuenta una parte de todo lo que has aprendido.</p>
    <div className={s.celebrationActions}><button type="button" onClick={onClose}>¡A seguir brillando!</button><button type="button" onClick={onExplore}>Ver mi constelación →</button></div>
  </dialog>
}
