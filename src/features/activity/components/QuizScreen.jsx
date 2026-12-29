import { Navigate, useSearchParams } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Loading from '../../../components/Loading'
import { useGame } from '../../../hooks/useGame'
import { resultPath, resultStateOf } from '../activityResult'
import { useQuizSlot } from '../hooks/useQuizSlot'
import QuizPlay from './QuizPlay'

// 퀴즈 칸을 이어 풀거나 시작한다. Body는 유형별 문항 화면
export default function QuizScreen({ type, Body }) {
  const slotId = useSearchParams()[0].get('slot')
  const { gameId, game, noGame, error, refetch } = useGame({ keep: true })
  const slot = useQuizSlot({ gameId, slotId })

  if (!slotId || noGame) return <Navigate to="/main" replace />
  if (error || slot.error) {
    return <ConnectionDialog onRetry={() => (error ? refetch() : slot.refetch())} />
  }
  if (!game || !slot.data) return <Loading />
  if (slot.data.completed) {
    return (
      <Navigate
        to={resultPath(slotId)}
        replace
        state={{ activityType: type, ...resultStateOf(slot.data.result) }}
      />
    )
  }
  // 가출이나 엔딩으로 중단된 칸에는 풀 문항이 없다.
  if (!slot.data.question) return <Navigate to="/main" replace />
  return (
    <QuizPlay
      type={type}
      Body={Body}
      gameId={gameId}
      slotId={slotId}
      daughter={game.daughter}
      initialStress={game.stats.stress}
      initial={slot.data}
    />
  )
}
