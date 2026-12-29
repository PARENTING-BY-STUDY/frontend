import { useNavigate } from 'react-router'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import { EVENTS, ROUNDS } from '../constants'
import { useClearFestival } from '../hooks/useFestival'
import Arena from './Arena'
import styles from './MatchFrame.module.css'
import ScoreBoard from './ScoreBoard'
import { DaughterSpeaker, RivalSpeaker } from './Speakers'

// 네 종목이 함께 쓰는 경기 화면 틀: 점수판, 경기판, 딸과 상대, 기권, 승패 도장
// aside에는 경기판 밖에 놓는 부품을 넣는다.
export default function MatchFrame({ eventType, match, play, score, counter, aside, children }) {
  const navigate = useNavigate()
  const clearFestival = useClearFestival()
  const event = EVENTS[eventType]
  const { daughter, rival, round } = match
  const { lines, ended, outcome } = play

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
      {/* 기권은 고도화 기능이라 자리만 두고 동작은 넣지 않는다. */}
      {!ended && (
        <div className={styles.forfeit}>
          <Button data-bubble-avoid="" aria-disabled="true">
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
    </>
  )
}
