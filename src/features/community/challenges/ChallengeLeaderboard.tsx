import { useId, useRef, useState } from 'react'
import { Check, Crown, Medal, Sparkles, Trophy, Target } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import type { LeaderboardEntry, LeaderboardPeriod, LeaderboardWindow } from '../../../../server/contracts'
import type { CommunityConnection } from '../connection'
import { publicMember } from '../connection'
import { MemberLink } from '../components/MemberLink'
import { leaderboardMotivation } from '../../../../shared/leaderboard-motivation'
import { useLeaderboards } from './useLeaderboards'
import { WeeklyLeaderboardCard } from './WeeklyLeaderboardCard'
import s from './leaderboard.module.css'

const periods = [['week', 'Semanal'], ['month', 'Mensual'], ['global', 'Global']] as const
const titles = { week: 'Top de la semana', month: 'Top del mes', global: 'Top global' }
function periodLabel(window: LeaderboardWindow) {
  if (!window.startDay) return 'Todos los puntos de tu historia en CAI'
  const start = new Date(window.startDay + 'T12:00:00Z')
  if (window.period === 'month') return new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(start)
  const end = new Date(Date.parse(window.endDay + 'T12:00:00Z') - 86_400_000)
  const format = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', timeZone: 'UTC' })
  return `${format.format(start)} — ${format.format(end)}`
}

function Podium({ entries, owner }: { entries: LeaderboardEntry[]; owner: string }) {
  const reduced = useReducedMotion()
  return <ol className={s.podium} data-count={entries.length} aria-label="Los tres primeros">
    {entries.map((entry, index) => <m.li key={entry.member.id} data-rank={entry.rank} data-me={entry.member.id === owner} data-leaderboard-member={entry.member.id} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : index * .06, duration: reduced ? 0 : .22 }}>
      <span className={s.crown} aria-hidden="true">{entry.rank === 1 ? <Crown size={36} strokeWidth={1.6} /> : <Sparkles size={18} />}</span>
      <div className={s.podiumAvatar}><MemberLink member={publicMember(entry.member)} avatar />{entry.member.id === owner && <span className={[s.you,s.podiumYou].join(' ')}>Tú</span>}</div>
      <strong className={s.podiumName}><MemberLink member={publicMember(entry.member)} /></strong>
      <span className={s.podiumPoints}>{entry.points.toLocaleString('es-MX')} <small>pts</small></span>
      <div className={s.platform}><b>#{entry.rank}</b><small>{entry.tied ? 'Puesto compartido' : entry.rank === 1 ? '¡A lo más alto!' : 'Cada día suma'}</small></div>
    </m.li>)}
  </ol>
}

export function ChallengeLeaderboard({ connection, compact = false }: { connection: CommunityConnection; compact?: boolean }) {
  return compact ? <WeeklyLeaderboardCard connection={connection}/> : <DetailedLeaderboard connection={connection}/>
}

function DetailedLeaderboard({ connection }: { connection: CommunityConnection }) {
  const id = useId(), buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [selected, setSelected] = useState<LeaderboardPeriod>('month')
  const period = selected
  const { data, loading, error, refresh } = useLeaderboards(connection)
  const window = data?.[period], me = connection.user.publicId
  const inTop = window?.entries.some(entry => entry.member.id === me)
  const motivation=window?leaderboardMotivation(window,me):null
  return <section id="challenge-leaderboards" className={s.board} data-leaderboard-view="detailed" aria-labelledby={id + '-title'}>
    <div className={s.boardTop}><header className={s.heading}><span className={s.headingArt} aria-hidden="true"><Trophy size={32} /></span><div><span className={s.kicker}>TRES PREGUNTAS. MUCHAS FORMAS DE LLEGAR LEJOS.</span><h2 id={id + '-title'}>{titles[period]}<span aria-hidden="true"> ✦</span></h2></div></header>
    <div className={s.tabs} role="tablist" aria-label="Periodo de la clasificación" onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const index = periods.findIndex(([key]) => key === selected)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowRight' ? 1 : 2)) % 3
      setSelected(periods[next]![0]); buttons.current[next]?.focus()
    }}>{periods.map(([key, label], index) => <button ref={element => { buttons.current[index] = element }} key={key} type="button" role="tab" id={id + '-' + key} aria-controls={id + '-panel'} aria-selected={selected === key} tabIndex={selected === key ? 0 : -1} onClick={() => setSelected(key)}>{label}</button>)}</div></div>
    <div id={id + '-panel'} role="tabpanel" aria-labelledby={id + '-' + selected}>
      {error && <div className={s.error} role="alert"><p>{error}</p><button type="button" disabled={loading} onClick={() => { void refresh() }}>Volver a intentar</button></div>}
      {loading && !data && <p className={s.loading} role="status">Preparando el Top…</p>}
      {window && <>
        <div className={s.periodLine}><span>{periodLabel(window)}</span><span>{window.participants} {window.participants === 1 ? 'participante' : 'participantes'}</span></div>
        {window.entries.length ? <div className={s.standings}><Podium key={period} entries={window.entries.slice(0, 3)} owner={me} />{window.entries.length>3&&<ol className={s.rows} start={4} aria-label="Resto del Top 10">{window.entries.slice(3).map(entry => <li key={entry.member.id} value={entry.rank} data-me={entry.member.id === me} data-leaderboard-member={entry.member.id}>
          <span className={s.place}>#{entry.rank}</span><MemberLink member={publicMember(entry.member)} avatar small />
          <div className={s.rowIdentity}><strong><MemberLink member={publicMember(entry.member)} /></strong><small>{entry.member.id === me && <span className={s.you}>Tú</span>}{entry.tied && <span>Puesto compartido</span>}</small></div>
          <b className={s.points}>{entry.points.toLocaleString('es-MX')}<small>pts</small></b>
        </li>)}</ol>}</div> : <div className={s.empty}><span aria-hidden="true">✦</span><h3>El primer paso puede ser tuyo.</h3><p>Todavía no hay puntos en este periodo. Responde un reto para empezar.</p></div>}
        <aside className={s.myPlace} data-in-top={inTop} data-leading={window.me.rank===1} aria-label="Mi lugar en la clasificación"><div className={s.myScore}><span className={s.personalEmblem} aria-hidden="true">{window.me.rank===1?<Crown size={29}/>:<Medal size={29}/>}</span><div><span className={s.panelKicker}>TU RECORRIDO CUENTA</span><strong>{window.me.rank === null ? 'Tu lugar empieza aquí' : `Tu lugar: #${window.me.rank}`}</strong><p><b>{window.me.points.toLocaleString('es-MX')} pts</b> {period === 'week' ? 'esta semana' : period === 'month' ? 'este mes' : 'en total'}</p>{inTop&&<span className={s.personalMilestone}><Check size={13} aria-hidden="true"/>En el Top 10</span>}</div></div><div className={s.motivation}><Target size={28} aria-hidden="true"/><div><span className={s.panelKicker}>{window.me.rank===1?'SIGUE BRILLANDO':'TU PRÓXIMO PASO'}</span><strong>{motivation?.headline}</strong><p>{motivation?.detail}</p></div></div></aside>
      </>}
    </div>
    <footer className={s.footer}><details><summary>Cómo se calcula el Top</summary><p>Hasta 10 participantes. Los empates comparten puesto. Solo cuentan los puntos oficiales de Retos; tus respuestas siguen siendo privadas.{period !== 'global' ? ` ${period === 'week' ? 'La semana empieza el lunes' : 'El mes empieza el día 1'}, hora de Ciudad de México.` : ' El Top global no se reinicia.'}</p></details><button type="button" disabled={loading} onClick={() => { void refresh() }}>{loading ? 'Actualizando…' : 'Actualizar Top'}</button></footer>
  </section>
}
