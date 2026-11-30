import { useId, useRef, useState } from 'react'
import { Crown, Sparkles, Trophy, TrendingUp } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import type { LeaderboardEntry, LeaderboardPeriod, LeaderboardWindow } from '../../../../server/contracts'
import type { CommunityConnection } from '../connection'
import { publicMember } from '../connection'
import { MemberLink } from '../components/MemberLink'
import { useCommunity } from '../context'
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
      <span className={s.crown} aria-hidden="true">{entry.rank === 1 ? <Crown size={24} /> : <Sparkles size={20} />}</span>
      <div className={s.podiumAvatar}><MemberLink member={publicMember(entry.member)} avatar /></div>
      <strong className={s.podiumName}><MemberLink member={publicMember(entry.member)} /></strong>
      {entry.member.id === owner && <span className={s.you}>Tú</span>}
      <span className={s.podiumPoints}>{entry.points.toLocaleString('es-MX')} <small>pts</small></span>
      <div className={s.platform}><b>#{entry.rank}</b><small>{entry.tied ? 'Puesto compartido' : entry.rank === 1 ? '¡A lo más alto!' : 'Cada día suma'}</small></div>
    </m.li>)}
  </ol>
}

export function ChallengeLeaderboard({ connection, compact = false }: { connection: CommunityConnection; compact?: boolean }) {
  return compact ? <WeeklyLeaderboardCard connection={connection}/> : <DetailedLeaderboard connection={connection}/>
}

function DetailedLeaderboard({ connection, compact = false }: { connection: CommunityConnection; compact?: boolean }) {
  const { dispatch } = useCommunity(), id = useId(), buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [selected, setSelected] = useState<LeaderboardPeriod>('month')
  const period = compact ? 'week' : selected
  const { data, loading, error, refresh } = useLeaderboards(connection)
  const window = data?.[period], me = connection.user.publicId
  const inTop = window?.entries.some(entry => entry.member.id === me)
  const RowContainer = compact ? 'details' : 'div'
  return <section id={compact ? undefined : 'challenge-leaderboards'} className={`${s.board} ${compact ? s.compact : ''}`} aria-labelledby={id + '-title'}>
    <header className={s.heading}><div><span className={s.kicker}><Trophy size={15} /> {compact ? 'UNA NUEVA OPORTUNIDAD CADA LUNES' : 'EL TOP DE RETOS'}</span><h2 id={id + '-title'}>{titles[period]}<span aria-hidden="true"> ✦</span></h2><p>{compact ? 'Tres preguntas al día. Muchas formas de llegar lejos.' : period === 'global' ? 'La constancia de siempre también merece su lugar.' : 'Un pequeño esfuerzo cada día puede llevarte muy alto.'}</p></div><span className={s.headingArt} aria-hidden="true"><Trophy size={48} /></span></header>
    {!compact && <div className={s.tabs} role="tablist" aria-label="Periodo de la clasificación" onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const index = periods.findIndex(([key]) => key === selected)
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowRight' ? 1 : 2)) % 3
      setSelected(periods[next]![0]); buttons.current[next]?.focus()
    }}>{periods.map(([key, label], index) => <button ref={element => { buttons.current[index] = element }} key={key} type="button" role="tab" id={id + '-' + key} aria-controls={id + '-panel'} aria-selected={selected === key} tabIndex={selected === key ? 0 : -1} onClick={() => setSelected(key)}>{label}</button>)}</div>}
    <div id={id + '-panel'} role={compact ? undefined : 'tabpanel'} aria-labelledby={compact ? undefined : id + '-' + selected}>
      {error && <div className={s.error} role="alert"><p>{error}</p><button type="button" disabled={loading} onClick={() => { void refresh() }}>Volver a intentar</button></div>}
      {loading && !data && <p className={s.loading} role="status">Preparando el Top…</p>}
      {window && <>
        <div className={s.periodLine}><span>{periodLabel(window)}</span><span>{window.participants} {window.participants === 1 ? 'participante' : 'participantes'}</span></div>
        {window.entries.length ? <><Podium key={period} entries={window.entries.slice(0, 3)} owner={me} /><RowContainer className={s.rankList}>{compact && <summary>Ver Top 10 <span aria-hidden="true">＋</span></summary>}<ol className={s.rows} start={4} aria-label="Resto del Top 10">{window.entries.slice(3).map(entry => <li key={entry.member.id} value={entry.rank} data-me={entry.member.id === me} data-leaderboard-member={entry.member.id}>
          <span className={s.place}>#{entry.rank}</span><MemberLink member={publicMember(entry.member)} avatar small />
          <div className={s.rowIdentity}><strong><MemberLink member={publicMember(entry.member)} /></strong><small>{entry.member.id === me ? 'Tú · ' : ''}{entry.tied ? 'Puesto compartido' : 'Sigue sumando'}</small><span className={s.scoreTrack} aria-hidden="true"><span style={{ width: `${Math.max(4, entry.points / window.entries[0]!.points * 100)}%` }} /></span></div>
          <b className={s.points}>{entry.points.toLocaleString('es-MX')}<small>pts</small></b>
        </li>)}</ol></RowContainer></> : <div className={s.empty}><span aria-hidden="true">✦</span><h3>El primer paso puede ser tuyo.</h3><p>Todavía no hay puntos en este periodo. Responde un reto para empezar.</p></div>}
        <aside className={s.myPlace} aria-label="Mi lugar en la clasificación"><TrendingUp size={24} aria-hidden="true" /><div><strong>{window.me.rank === null ? 'Tu próximo punto empieza hoy' : inTop ? '¡Estás en el Top 10!' : `Tu lugar: #${window.me.rank}`}</strong><p>{window.me.points.toLocaleString('es-MX')} puntos {period === 'week' ? 'esta semana' : period === 'month' ? 'este mes' : 'acumulados'} · {window.me.rank === null ? 'Cada intento cuenta.' : 'Tu constancia se nota.'}</p></div></aside>
      </>}
    </div>
    <footer className={s.footer}><p>Hasta 10 participantes. Los empates comparten puesto. Solo cuentan los puntos oficiales de Retos; tus respuestas siguen siendo privadas.{period !== 'global' ? ` ${period === 'week' ? 'La semana empieza el lunes' : 'El mes empieza el día 1'}, hora de Ciudad de México.` : ' El Top global no se reinicia.'}</p>{compact ? <button type="button" onClick={() => dispatch({ type: 'section', section: 'challenges' })}>Ver todos los Top →</button> : <button type="button" disabled={loading} onClick={() => { void refresh() }}>{loading ? 'Actualizando…' : 'Actualizar Top'}</button>}</footer>
  </section>
}
