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

// 서버가 실패 사유를 주지 않았을 때 대신 보여 주는 문구
const DEFAULT_FAILURE = 'AI 응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.'

// 수확제 대진 화면(FES-008). 대진표를 보여 주고, 문제가 준비되면 딸의 경기로 들어간다.
export default function BracketPage() {
  const navigate = useNavigate()
  // '입장'을 눌러 문제가 준비되기를 기다리는 중인지
  const [entering, setEntering] = useState(false)
  // 수확제 상태와 대진을 함께 조회한다. 입장을 누른 뒤에는 문제 준비 상태를 계속 확인한다.
  const festivalQuery = useFestival({ withBracket: true, watching: entering })
  const { festival, game, noGame, events, bracket, isLoading, error, refetch } = festivalQuery
  // 문제 다시 만들기 요청(FES-API-010)
  const regenerate = useRetryContent(festival)

  // 대진 응답을 화면용으로 바꾼다. current는 딸이 지금 치를 경기다.
  const board = bracket && game && readBracket(bracket, game.daughter.name)
  const current = board?.current ?? null
  const event = EVENTS[events?.selectedEvent]
  // 문제 준비 상태: PENDING · PROCESSING · READY · FAILED
  const contentState = events?.contentState
  // 입장을 눌렀고, 문제가 준비됐고, 치를 경기가 있을 때만 이동할 주소가 생긴다.
  const matchPath =
    entering && contentState === 'READY' && current ? `${event.path}?match=${current.matchId}` : null

  // 문제가 준비되면 경기로 들어간다.
  useEffect(() => {
    if (matchPath) navigate(matchPath)
  }, [matchPath, navigate])

  // 종목을 아직 고르지 않았으면 종목 선택 화면으로 보낸다.
  if (events && !events.selectedEvent) return <Navigate to="/festival" replace />
  // 불러오는 중이거나 조회에 실패했으면 대진 대신 상태 안내를 보여 준다.
  if (isLoading || error || !board) {
    return (
      <>
        <Arena />
        <FestivalStatus noGame={noGame} error={error} onRetry={refetch} />
      </>
    )
  }

  // result는 수확제가 끝났을 때만 있다. 끝났으면 상대 없이 순위와 등급을 보여 준다.
  const { result } = events
  const place = result && PLACES[result.place]
  const round = current && ROUNDS[current.round]
  const rival = !result && current ? rivalOf(board.rivalNameIn(current)) : null
  // 다시 만들기 요청 뒤의 처리
  const onRegenerated = {
    // 받은 상태를 바로 반영해 실패 안내를 '준비하고 있습니다'로 바꾼다.
    onSuccess: (response) => festivalQuery.setContentState(response.contentState),
    // 다시 보내도 소용없는 오류면 실제 상태를 새로 조회한다.
    onError: (failure) => {
      if (!failure.retryable) festivalQuery.refetchEvents()
    },
  }

  return (
    <>
      <Arena />
      {/* 8강부터 우승까지의 대진표 */}
      <BracketBoard columns={board.columns} champion={board.champion} />
      <div className={styles.foot}>
        <span className={styles.summary}>
          <Icon id={event.icon} size="sm" />
          {result && `${event.name} · ${place.name} · 등급 ${result.grade}`}
          {rival && `${event.name} · ${round.name} · ${game.daughter.name} vs ${rival.name}`}
        </span>
        {/* 수확제가 끝났으면 결과 화면으로 */}
        {result && (
          <Button primary data-bubble-avoid="" onClick={() => navigate('/festival/result')}>
            결과
          </Button>
        )}
        {/* 치를 경기가 남았으면 경기로 */}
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
      {/* 입장을 눌렀지만 문제가 아직 없을 때의 안내: 생성 실패 또는 준비 중 */}
      {entering && contentState !== 'READY' && (
        <Paper className={styles.prepare} role="status">
          {contentState === 'FAILED' ? (
            <>
              {/* 서버가 알려 준 실패 사유(FES-API-012 failureReason)를 그대로 보여 준다. */}
              <p>{events.failureReason || DEFAULT_FAILURE}</p>
              {/* 연결 문제로 요청이 실패했으면 같은 요청을 다시 보내고, 아니면 새로 요청한다. */}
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
