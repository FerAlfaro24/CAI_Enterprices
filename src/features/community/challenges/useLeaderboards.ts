import { useCallback, useEffect, useRef, useState } from 'react'
import type { LeaderboardsSnapshot } from '../../../../server/contracts'
import { ApiError, leaderboardsApi } from '../../local-access/api'
import type { CommunityConnection } from '../connection'

/** Una avería del Top no bloquea las preguntas ni el resto de la comunidad. */
export function useLeaderboards(connection: CommunityConnection) {
  const [data, setData] = useState<LeaderboardsSnapshot | null>(null)
  const [error, setError] = useState(''), [loading, setLoading] = useState(true)
  const sequence = useRef(0), { handleFailure } = connection
  const read = useCallback(() => {
    const version = ++sequence.current
    return leaderboardsApi.get().then(result => {
      if (version === sequence.current) { setData(result); setError('') }
    }).catch((error: unknown) => {
      if (version !== sequence.current) return
      if (error instanceof ApiError && error.status === 401) handleFailure(error)
      setError('No pudimos actualizar la clasificación. Puedes seguir practicando e intentarlo de nuevo.')
    }).finally(() => { if (version === sequence.current) setLoading(false) })
  }, [handleFailure])
  useEffect(() => {
    const generation = sequence
    void read()
    return () => { generation.current++ }
  }, [read, connection.challenges, connection.user.displayName, connection.user.avatarPath])
  const refresh = () => { setLoading(true); setError(''); return read() }
  return { data, loading, error, refresh }
}
