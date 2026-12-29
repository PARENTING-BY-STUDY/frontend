import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import Button from '../../../components/Button'
import Dialog from '../../../components/Dialog'
import Icon from '../../../components/Icon'
import RetryNotice from '../../../components/RetryNotice'
import { readBracket } from '../bracket'
import Arena from '../components/Arena'
import FestivalStatus from '../components/FestivalStatus'
import GradeMark from '../components/GradeMark'
import { DaughterSpeaker } from '../components/Speakers'
import { EVENTS, PLACES, ROUNDS } from '../constants'
import { useFestival, useSelectEvent, useSkipFestival } from '../hooks/useFestival'
import styles from './FestivalPage.module.css'

export default function FestivalPage() {
  const navigate = useNavigate()
  const { festival, game, noGame, events, bracket, isLoading, error, refetch, refetchEvents } =
    useFestival({ withBracket: true })
  const [picked, setPicked] = useState(null)
  const [skipping, setSkipping] = useState(false)
  const select = useSelectEvent(festival)
  const skip = useSkipFestival(festival)

  if (isLoading || error || !events) {
    return (
      <>
        <Arena />
        <FestivalStatus noGame={noGame} error={error} onRetry={refetch} />
      </>
    )
  }
  if (['SKIPPED', 'RUNAWAY_ABSENT'].includes(events.festivalState)) {
    return <Navigate to="/main" replace />
  }

  const { selectedEvent, result } = events
  const current = bracket && readBracket(bracket, game.daughter.name).current

  const statusOf = (eventType) => {
    if (eventType !== selectedEvent) return null
    if (result) return PLACES[result.place].name
    return current && `${ROUNDS[current.round].name} 진행 중`
  }
  const open = (eventType) => {
    if (!selectedEvent) setPicked(eventType)
    else navigate(result ? '/festival/result' : '/festival/bracket')
  }

  // 다시 보내도 받지 않을 요청이면 창을 닫고 지금 상태를 다시 불러온다.
  const rejectWith = (close) => (failure) => {
    if (failure.retryable) return
    close()
    refetchEvents()
  }
  const closePick = () => {
    select.reset()
    setPicked(null)
  }
  const onSelect = {
    onSuccess: () => navigate('/festival/bracket'),
    onError: rejectWith(closePick),
  }
  const closeSkip = () => {
    skip.reset()
    setSkipping(false)
  }
  const onSkip = {
    onSuccess: () => navigate('/main', { replace: true }),
    onError: rejectWith(closeSkip),
  }

  return (
    <>
      <Arena />
      <div className={styles.banner} data-bubble-avoid="">
        {festival.year}년차 수확제 토너먼트
      </div>
      <div className={styles.events} data-bubble-avoid="">
        {events.events.map(({ eventType, name }) => {
          const { stat, icon } = EVENTS[eventType]
          const status = statusOf(eventType)
          return (
            <button
              key={eventType}
              type="button"
              className={styles.event}
              disabled={Boolean(selectedEvent) && eventType !== selectedEvent}
              onClick={() => open(eventType)}
            >
              {result && eventType === selectedEvent && (
                <GradeMark grade={result.grade} className={styles.grade} />
              )}
              <Icon id={icon} className={styles.icon} />
              <b>{name}</b>
              <small>
                {stat} 부문
                {status && (
                  <>
                    {' · '}
                    <span className={styles.status}>{status}</span>
                  </>
                )}
              </small>
            </button>
          )
        })}
      </div>
      <div className={styles.row} data-bubble-avoid="">
        {!selectedEvent && <Button onClick={() => setSkipping(true)}>건너뛰기</Button>}
        <Button disabled={!result} onClick={() => navigate('/festival/result')}>
          결과
        </Button>
      </div>
      <DaughterSpeaker
        daughter={game.daughter}
        emotion={game.emotion}
        line={result ? '내년엔 어떤 부문에 나가 볼까.' : '떨리지만 끝까지 가 볼래.'}
      />
      {picked && (
        <Dialog
          title={`${EVENTS[picked].name} 부문 출전`}
          warning="한 부문만 출전할 수 있습니다."
          onClose={closePick}
          actions={[
            {
              label: '출전',
              primary: true,
              onClick: () => !select.isPending && select.send(picked, onSelect),
            },
            { label: '다시 고르기', onClick: closePick },
          ]}
        >
          {select.error?.retryable && <RetryNotice onRetry={() => select.retry(onSelect)} />}
        </Dialog>
      )}
      {skipping && (
        <Dialog
          title="수확제 건너뛰기"
          warning="등급과 보상 없이 11월 일정으로 넘어갑니다."
          onClose={closeSkip}
          actions={[
            {
              label: '건너뛰기',
              primary: true,
              onClick: () => !skip.isPending && skip.send(null, onSkip),
            },
            { label: '취소', onClick: closeSkip },
          ]}
        >
          {skip.error?.retryable && <RetryNotice onRetry={() => skip.retry(onSkip)} />}
        </Dialog>
      )}
    </>
  )
}
