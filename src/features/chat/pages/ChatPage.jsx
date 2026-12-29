import { Navigate, useNavigate, useSearchParams } from 'react-router'
import Dialog from '../../../components/Dialog'
import Loading from '../../../components/Loading'
import { useGame } from '../../../hooks/useGame'
import ChatBook from '../components/ChatBook'

export default function ChatPage() {
  const navigate = useNavigate()
  const slotId = useSearchParams()[0].get('slot')
  const { gameId, game, noGame, error, refetch } = useGame()

  if (noGame) return <Navigate to="/main" replace />
  if (game) return <ChatBook gameId={gameId} slotId={slotId} game={game} />
  if (!error) return <Loading />
  return (
    <Dialog
      title="연결 문제"
      actions={[
        { label: '다시 시도', primary: true, onClick: refetch },
        { label: '타이틀로', onClick: () => navigate('/title') },
      ]}
    />
  )
}
