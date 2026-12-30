import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router'
import Button from '../../../components/Button'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Daughter from '../../../components/Daughter'
import Loading from '../../../components/Loading'
import { EMOTIONS } from '../../../constants/game'
import { useGame } from '../../../hooks/useGame'
import { useDebugStore } from '../../../store/debugStore'
import { useIsDeveloper } from '../../../utils/developer'
import EventCard from '../components/EventCard'

const EVENTS = {
  DEPRESSED: {
    line: '요즘 아무것도 하기 싫어… 머리가 너무 무거워.',
    warning: '스트레스가 200이 되면 가출합니다.',
    action: { label: '휴식 편성', path: '/schedule' },
  },
  ANGRY: {
    line: '…아빠는 나한테 관심 없잖아. 말 걸지 마.',
    action: { label: '대화', path: '/chat' },
  },
}

export default function StatusEventPage() {
  const navigate = useNavigate()
  const { game, noGame, isLoading, error, refetch } = useGame()
  const developer = useIsDeveloper()
  const previewStatus = useDebugStore((state) => state.previewStatus)
  const clearPreviewStatus = useDebugStore((state) => state.clearPreviewStatus)

  useEffect(() => () => clearPreviewStatus(), [clearPreviewStatus])

  if (isLoading) return <Loading />
  if (error && !game) return <ConnectionDialog onRetry={refetch} />
  if (noGame) return <Navigate to="/title" replace />

  const emotionKey = import.meta.env.DEV && developer && previewStatus ? previewStatus : game.emotion
  const event = EVENTS[emotionKey]
  if (!event) return <Navigate to="/main" replace />

  const { name, icon, face } = EMOTIONS[emotionKey]
  return (
    <>
      <EventCard
        icon={icon}
        title={name}
        line={event.line}
        warning={event.warning}
        actions={
          <>
            <Button
              primary
              onClick={() => {
                clearPreviewStatus()
                navigate(event.action.path)
              }}
            >
              {event.action.label}
            </Button>
            {/* 고도화 기능이라 자리만 두고 동작은 넣지 않는다. */}
            <Button aria-disabled="true">간식</Button>
          </>
        }
      />
      <Daughter x={1500} age={game.daughter.age} face={face} />
    </>
  )
}
