import type { LearningCardData } from '../../../../server/contracts'
import s from './collectibles.module.css'

import {learningActivities} from './learningActivities'

/** Mismo objeto visual en editor, colección y publicaciones; nunca simula reproducción. */
export function LearningCard({ card, cover, full = false, horizontal = false, headingId, showTitle = true, onOpen, discoveryPreview = false }: { card: LearningCardData; cover?: string; full?: boolean; horizontal?: boolean; headingId?: string; showTitle?: boolean; onOpen?: () => void;discoveryPreview?:boolean }) {
  const activity = learningActivities[card.category], details = card.details ?? {}
  const artwork = <div className={s.artwork} data-category={card.category}>
    <span className={s.artStars} aria-hidden="true">✦ · ✧</span>
    <div className={s.vinyl} aria-hidden="true"><i>CAI</i></div>
    <div className={s.coverObject}>{cover ? <img src={cover} alt={'Portada de ' + (card.title || activity.label)} loading="lazy" /> : <div className={s.typeCover}><small>{activity.label.toUpperCase()}</small><strong>{card.title || activity.title}</strong><span aria-hidden="true">{activity.symbol}</span></div>}</div>
    <span className={s.bookmark} aria-hidden="true" /><span className={s.filmEdge} aria-hidden="true" />
    <small className={s.artCaption}>{card.category === 'reading' ? 'UNA PÁGINA MÁS LEJOS' : card.category === 'music' ? 'EN MI PLAYLIST' : 'OTRA FORMA DE MIRAR'}</small>
  </div>
  return <div className={`${s.collectible} ${full ? s.full : ''} ${horizontal ? s.horizontal : ''} ${discoveryPreview?s.discoveryPreview:''}`} data-category={card.category}>
    {onOpen ? <button type="button" className={s.artButton} onClick={onOpen} aria-label={'Abrir ' + card.title}>{artwork}</button> : artwork}
    <div className={s.cardCopy}><span className={s.kicker}>{activity.label} · MI DESCUBRIMIENTO</span>{showTitle && <h3 id={headingId}>{card.title || 'Tu próxima historia'}</h3>}
      {details.creator && <p className={s.creator}>{details.creator}</p>}
      {card.category === 'screen' && (details.screenType || details.season || details.episode) && <p className={s.creator}>{details.screenType === 'series' ? 'Serie' : details.screenType === 'movie' ? 'Película' : ''}{details.screenType !== 'movie' && details.season ? ` · Temporada ${details.season}` : ''}{details.screenType !== 'movie' && details.episode ? ` · Episodio ${details.episode}` : ''}</p>}
      <p className={s.reflection}>{card.practice || 'Lo que aprendiste, contado con tus palabras. En español, inglés o un poco de los dos.'}</p>
      {full && <>{card.expression && <blockquote><small>PALABRAS QUE ME LLEVO</small>{card.expression}</blockquote>}{details.favoriteQuote && <blockquote>“{details.favoriteQuote}”</blockquote>}
        {card.example && <blockquote><small>MI EJEMPLO</small>{card.example}</blockquote>}
        <div className={s.detailChips}>{[details.readingAmount, ...(details.practiceModes ?? []), details.watchScope, details.audioLanguage && `Audio: ${details.audioLanguage}`, details.subtitlesLanguage && `Subtítulos: ${details.subtitlesLanguage}`].filter(Boolean).map((text, i) => <span key={i}>{text}</span>)}</div>
        {details.recommendation && <p className={s.recommendation}>{details.recommendation}</p>}</>}
    </div>
  </div>
}
