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
  // 다시 시도해도 풀리지 않는 오류면 메인으로 돌아간다. (ACT-API-014)
  // 예: 지금 진행할 수 없는 칸(409), 없는 칸(404), 잠긴 과목(403)
  // retryable은 연결이 끊겼거나 서버 오류(5xx)일 때만 true다. 그때는 아래 '연결 문제' 창에서 다시 시도한다.
  // 로그인이 끊긴 오류(401)는 공통 화면(AppLayout)이 로그인으로 보내므로 여기서 메인으로 옮기지 않는다.
  const blocked = set.error && !set.error.retryable && set.error.statusCode !== 401
  // 딸 정보를 못 불러온 오류(error)가 함께 있으면 그 오류를 먼저 '연결 문제' 창으로 보여 준다.
  if (!error && blocked) return <Navigate to="/main" replace />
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
