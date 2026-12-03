import type { Database } from './database.ts'
import type { LeaderboardPeriod, LeaderboardWindow, LeaderboardsSnapshot, StudentUser } from './contracts.ts'
import { challengeDay, challengeTimeZone } from './challenges.ts'
import { publicProfileId } from './public-profiles.ts'
import { profileAppearance } from './profile-media.ts'
import { unrestrictedStudent } from './student-restrictions.ts'
import { HttpError } from './validation.ts'

const addDays = (day: string, count: number) => new Date(Date.parse(day + 'T12:00:00Z') + count * 86_400_000).toISOString().slice(0, 10)
export function leaderboardPeriods(now: Date) {
  const day = challengeDay(now), date = new Date(day + 'T12:00:00Z')
  const week = addDays(day, -((date.getUTCDay() + 6) % 7)), month = day.slice(0, 7) + '-01'
  const nextMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1)).toISOString().slice(0, 10)
  return { day, week: { start: week, end: addDays(week, 7) }, month: { start: month, end: nextMonth }, global: { start: null, end: null } }
}

/** Solo puntos ya guardados por Retos; no recibe puntuaciones del navegador. */
export function leaderboardsRepository(db: Database, clock: () => Date = () => new Date()) {
  const query = db.prepare(`WITH totals AS (
    SELECT r.id AS student_id, json_extract(r.payload,'$.displayName') AS display_name,
      json_extract(r.payload,'$.avatarColor') AS avatar_color, SUM(a.points) AS points
    FROM challenge_attempts a JOIN requests r ON r.id=a.student_id JOIN students s ON s.request_id=r.id
    WHERE a.day>=? AND a.day<=? AND r.status='aprobada' AND s.status='activo' AND ${unrestrictedStudent('r.id')}
    GROUP BY r.id HAVING SUM(a.points)>0
  ), ranked AS (
    SELECT *, RANK() OVER (ORDER BY points DESC) AS place,
      ROW_NUMBER() OVER (ORDER BY points DESC,student_id ASC) AS position,
      COUNT(*) OVER () AS participants, COUNT(*) OVER (PARTITION BY points) AS ties FROM totals
  ) SELECT * FROM ranked WHERE position<=10 OR student_id=? ORDER BY position`)
  return {
    snapshot(user: StudentUser): LeaderboardsSnapshot {
      const owner = Number(user.id.slice(4))
      if (!db.prepare(`SELECT r.id FROM requests r JOIN students s ON s.request_id=r.id WHERE r.id=? AND r.status='aprobada' AND s.status='activo' AND ${unrestrictedStudent('r.id')}`).get(owner)) throw new HttpError(401, 'Tu acceso a la comunidad ya no está disponible.')
      const now = clock(), periods = leaderboardPeriods(now)
      const window = (period: LeaderboardPeriod): LeaderboardWindow => {
        const range = periods[period], rows = query.all(range.start ?? '0001-01-01', periods.day, owner)
        const me = rows.find(row => row.student_id === owner)
        return {
          period, startDay: range.start, endDay: range.end, participants: Number(rows[0]?.participants ?? 0),
          entries: rows.filter(row => Number(row.position) <= 10).map(row => {
            const id = Number(row.student_id), avatar = profileAppearance(db, id).avatarPath
            return { rank: Number(row.place), points: Number(row.points), tied: Number(row.ties) > 1,
              member: { id: publicProfileId(db, id), displayName: String(row.display_name), avatarColor: String(row.avatar_color), ...(avatar ? { avatarPath: avatar } : {}) } }
          }),
          me: { rank: me ? Number(me.place) : null, points: Number(me?.points ?? 0) },
        }
      }
      return { day: periods.day, timeZone: challengeTimeZone, serverTime: now.toISOString(), week: window('week'), month: window('month'), global: window('global') }
    },
  }
}
