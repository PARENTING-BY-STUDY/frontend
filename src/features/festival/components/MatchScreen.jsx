import { Navigate } from 'react-router'
import { useMatch } from '../hooks/useMatch'
import Arena from './Arena'
import FestivalStatus from './FestivalStatus'

// 경기 정보와 문항이 준비되면 Play를 그린다.
export default function MatchScreen({ eventType, getContent, Play }) {
  const match = useMatch(eventType, getContent)

  if (match.wrongMatch) return <Navigate to="/festival/bracket" replace />
  const status = <FestivalStatus noGame={match.noGame} error={match.error} onRetry={match.refetch} />
  if (!match.content) {
    return (
      <>
        <Arena />
        {status}
      </>
    )
  }
  return (
    <>
      <Play key={match.ids.matchId} match={match} />
      {match.error && status}
    </>
  )
}
