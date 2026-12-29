import { Navigate, useSearchParams } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Loading from '../../../components/Loading'
import { useGame } from '../../../hooks/useGame'
import ChatBook from '../components/ChatBook'

export default function ChatPage() {
  const slotId = useSearchParams()[0].get('slot')
  const { gameId, game, noGame, error, refetch } = useGame({ keep: true })

  if (noGame) return <Navigate to="/main" replace />
  if (game) return <ChatBook gameId={gameId} slotId={slotId} game={game} />
  if (!error) return <Loading />
  return <ConnectionDialog onRetry={refetch} />
}
