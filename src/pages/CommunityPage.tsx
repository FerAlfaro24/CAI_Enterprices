import { CommunityWorkspace } from '../features/community/CommunityWorkspace'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { useCommunity } from '../features/community/context'

export function CommunityPage() {
  const [params, setParams] = useSearchParams()
  const { connection, dispatch } = useCommunity()
  useEffect(() => {
    const memberId = params.get('miembro')
    if (!memberId || !connection) return
    if (connection.members.some(member => member.id === memberId)) dispatch({ type: 'openSpace', memberId })
    const next = new URLSearchParams(params)
    next.delete('miembro')
    setParams(next, { replace: true })
  }, [params, setParams, connection, dispatch])
  return (
    <CommunityWorkspace />
  )
}
