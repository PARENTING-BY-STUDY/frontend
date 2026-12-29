import { useState } from 'react'
import { useNavigate } from 'react-router'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import Dialog from '../../../components/Dialog'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import RetryNotice from '../../../components/RetryNotice'
import { forfeitMatch } from '../api/forfeitMock'
import { EVENTS, ROUNDS } from '../constants'
import { useClearFestival, useSubmitAnswer } from '../hooks/useFestival'
import Arena from './Arena'
import styles from './MatchFrame.module.css'
import ScoreBoard from './ScoreBoard'
import { DaughterSpeaker, RivalSpeaker } from './Speakers'

// 네 종목이 함께 쓰는 경기 화면 틀: 점수판, 경기판, 딸과 상대, 기권, 승패 도장
// aside에는 경기판 밖에 놓는 부품을 넣는다.
export default function MatchFrame({ eventType, match, play, score, counter, aside, children }) {
  const navigate = useNavigate()
  const clearFestival = useClearFestival()
  const [asking, setAsking] = useState(false)
  const event = EVENTS[eventType]
  const { daughter, rival, round, ids } = match
  const { lines, ended, outcome } = play

  const forfeit = useSubmitAnswer(() => forfeitMatch(ids, { round, eventType, score }))
  const onForfeited = { onSuccess: (response) => play.finish(response, 0) }

  const goBracket = () => {
    clearFestival()
    navigate('/festival/bracket', { replace: true })
  }

  return (
    <>
      <Arena />
      <ScoreBoard
        round={ROUNDS[round].name}
        daughterName={daughter.name}
        rivalName={rival.name}
        score={score}
        max={event.max}
      />
      <Paper className={styles.board}>
        <div className={styles.top}>
          <h2 className={styles.title}>
            <Icon id={event.icon} />
            {event.name}
            <Badge style={{ background: event.color }}>{event.stat}</Badge>
          </h2>
          <span className={styles.counter}>{counter}</span>
        </div>
        <div className={styles.middle}>{children}</div>
      </Paper>
      {aside}
      <DaughterSpeaker
        daughter={daughter}
        emotion={match.emotion}
        line={lines.mine.text}
        no={lines.mine.no}
      />
      <RivalSpeaker rival={rival} line={lines.theirs.text} no={lines.theirs.no} />
      {!ended && (
        <div className={styles.forfeit}>
          <Button data-bubble-avoid="" onClick={() => setAsking(true)}>
            기권
          </Button>
        </div>
      )}
      {outcome && (
        <>
          <div className={`${styles.stamp} ${outcome === 'WIN' ? styles.win : styles.lose}`} role="status">
            {outcome === 'WIN' ? '승리!' : '패배'}
          </div>
          <div className={styles.after}>
            <Button primary onClick={goBracket}>
              대진표
            </Button>
          </div>
        </>
      )}
      {asking && !ended && (
        <Dialog
          title="기권"
          warning="이 경기는 상대 승리로 끝나며 되돌릴 수 없습니다."
          onClose={() => setAsking(false)}
          actions={[
            {
              label: '기권',
              primary: true,
              onClick: () => !forfeit.isPending && forfeit.send(null, onForfeited),
            },
            { label: '취소', onClick: () => setAsking(false) },
          ]}
        >
          {forfeit.error && <RetryNotice onRetry={() => forfeit.retry(onForfeited)} />}
        </Dialog>
      )}
    </>
  )
}
