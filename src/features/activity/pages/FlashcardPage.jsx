import { Navigate, useSearchParams } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Loading from '../../../components/Loading'
import { useGame } from '../../../hooks/useGame'
import { resultPath } from '../activityResult'
import FlashcardPlay from '../components/FlashcardPlay'
import { useFlashcards } from '../hooks/useFlashcards'

// 플래시카드 화면(ACT-001). 카드 3장을 통과·보관으로 고르고 제출한다.
export default function FlashcardPage() {
  // 주소의 slot은 진행할 행동칸 ID다.
  const slotId = useSearchParams()[0].get('slot')
  const { gameId, game, noGame, error, refetch } = useGame({ keep: true })
  const set = useFlashcards({ gameId, game, slotId })

  if (!slotId || noGame) return <Navigate to="/main" replace />
  if (error || set.error) {
    return <ConnectionDialog onRetry={() => (error ? refetch() : set.refetch())} />
  }
  if (!game || !set.data) return <Loading />
  // 이미 마친 칸이면 카드를 다시 고르지 않고 저장된 결과를 보여 준다.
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
