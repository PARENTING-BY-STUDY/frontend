import { useState } from 'react'
import { useNavigate } from 'react-router'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import Dialog from '../../../components/Dialog'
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
  // 기권 버튼을 눌러 확인 창이 열려 있는지
  const [asking, setAsking] = useState(false)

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
      {/* 기권하면 되돌릴 수 없으므로 바로 보내지 않고 한 번 더 묻는다. */}
      {!ended && (
        <div className={styles.forfeit}>
          <Button data-bubble-avoid="" onClick={() => setAsking(true)}>
            기권
          </Button>
        </div>
      )}
      {/* 묻는 동안에도 경기 시간은 흐른다. 그 사이 경기가 끝나면 창을 닫는다.
          창이 열리면 첫 버튼이 선택되므로, 실수로 기권하지 않게 '계속하기'를 먼저 둔다. */}
      {asking && !ended && (
        <Dialog
          title="경기를 기권할까요?"
          warning="기권하면 이 경기는 패배로 끝나며 되돌릴 수 없습니다."
          onClose={() => setAsking(false)}
          actions={[
            { label: '계속하기', onClick: () => setAsking(false) },
            {
              label: play.forfeiting ? '기권하는 중' : '기권하기',
              primary: true,
              onClick: () => play.forfeit(goBracket),
            },
          ]}
        >
          {play.forfeitFailed && !play.forfeiting && (
            <p role="alert">기권하지 못했어요. 잠시 뒤 다시 눌러 주세요.</p>
          )}
        </Dialog>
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
