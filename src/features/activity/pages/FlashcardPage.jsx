import { Navigate, useSearchParams } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Loading from '../../../components/Loading'
import { useGame } from '../../../hooks/useGame'
import { resultPath } from '../activityResult'
import FlashcardPlay from '../components/FlashcardPlay'
import { useFlashcards } from '../hooks/useFlashcards'

export default function FlashcardPage() {
  const slotId = useSearchParams()[0].get('slot')
  const { gameId, game, noGame, error, refetch } = useGame({ keep: true })
  const set = useFlashcards({ gameId, slotId })

  if (!slotId || noGame) return <Navigate to="/main" replace />
  if (error || set.error) {
    return <ConnectionDialog onRetry={() => (error ? refetch() : set.refetch())} />
  }
  if (!game || !set.data) return <Loading />
  if (set.data.finished) {
    return <Navigate to={resultPath(slotId)} replace state={set.data.finished} />
  }
  return (
    <FlashcardPlay
      gameId={gameId}
      slotId={slotId}
      cards={set.data.cards}
      age={game.daughter.age}
    />
  )
}
