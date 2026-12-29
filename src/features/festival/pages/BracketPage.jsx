import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import Button from '../../../components/Button'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import RetryNotice from '../../../components/RetryNotice'
import { readBracket } from '../bracket'
import Arena from '../components/Arena'
import BracketBoard from '../components/BracketBoard'
import FestivalStatus from '../components/FestivalStatus'
import { DaughterSpeaker, RivalSpeaker } from '../components/Speakers'
import { EVENTS, PLACES, ROUNDS } from '../constants'
import { useFestival, useRetryContent } from '../hooks/useFestival'
import { rivalOf } from '../rivals'
import styles from './BracketPage.module.css'

export default function BracketPage() {
  const navigate = useNavigate()
  const [entering, setEntering] = useState(false)
  const festivalQuery = useFestival({ withBracket: true, watching: entering })
  const { festival, game, noGame, events, bracket, isLoading, error, refetch } = festivalQuery
  const regenerate = useRetryContent(festival)

  const board = bracket && game && readBracket(bracket, game.daughter.name)
  const current = board?.current ?? null
  const event = EVENTS[events?.selectedEvent]
  const contentState = events?.contentState
  const matchPath =
    entering && contentState === 'READY' && current ? `${event.path}?match=${current.matchId}` : null

  // 문제가 준비되면 경기로 들어간다.
  useEffect(() => {
    if (matchPath) navigate(matchPath)
  }, [matchPath, navigate])

  if (events && !events.selectedEvent) return <Navigate to="/festival" replace />
  if (isLoading || error || !board) {
    return (
      <>
        <Arena />
        <FestivalStatus noGame={noGame} error={error} onRetry={refetch} />
      </>
    )
  }

  const { result } = events
  const place = result && PLACES[result.place]
  const round = current && ROUNDS[current.round]
  const rival = !result && current ? rivalOf(board.rivalNameIn(current)) : null
  const onRegenerated = {
    onSuccess: (response) => festivalQuery.setContentState(response.contentState),
    onError: (failure) => {
      if (!failure.retryable) festivalQuery.refetchEvents()
    },
  }

  return (
    <>
      <Arena />
      <BracketBoard columns={board.columns} champion={board.champion} />
      <div className={styles.foot}>
        <span className={styles.summary}>
          <Icon id={event.icon} size="sm" />
          {result && `${event.name} · ${place.name} · 등급 ${result.grade}`}
          {rival && `${event.name} · ${round.name} · ${game.daughter.name} vs ${rival.name}`}
        </span>
        {result && (
          <Button primary data-bubble-avoid="" onClick={() => navigate('/festival/result')}>
            결과
          </Button>
        )}
        {rival && (
          <Button primary data-bubble-avoid="" onClick={() => setEntering(true)}>
            <Icon id="IC-84" size="sm" />
            입장
          </Button>
        )}
      </div>
      <DaughterSpeaker
        daughter={game.daughter}
        emotion={game.emotion}
        line={place ? place.bracketLine : round?.line}
      />
      {rival && <RivalSpeaker rival={rival} line={rival.line} />}
      {entering && contentState !== 'READY' && (
        <Paper className={styles.prepare} role="status">
          {contentState === 'FAILED' ? (
            <>
              <p>AI 응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
              {regenerate.error?.retryable ? (
                <RetryNotice onRetry={() => regenerate.retry(onRegenerated)} />
              ) : (
                <Button
                  primary
                  disabled={regenerate.isPending}
                  onClick={() => regenerate.send(null, onRegenerated)}
                >
                  다시 생성하기
                </Button>
              )}
            </>
          ) : (
            <h2>
              <Icon id="IC-113" className={styles.spin} />
              문제를 준비하고 있습니다
            </h2>
          )}
        </Paper>
      )}
    </>
  )
}
