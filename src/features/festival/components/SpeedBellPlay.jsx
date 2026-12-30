import { useEffect, useEffectEvent, useState } from 'react'
import Icon from '../../../components/Icon'
import RetryNotice from '../../../components/RetryNotice'
import { strikeSpeedBell } from '../api/festivalApi'
import { openRound } from '../api/matchProgressMock'
import { useMatchPlay } from '../hooks/useMatch'
import MatchFrame from './MatchFrame'
import { pace } from '../../../store/paceStore'
import styles from './SpeedBellPlay.module.css'

const OPENING = { mine: '종은 내가 먼저 친다.', theirs: '손이 느리면 끝이야.', delay: 300 }
// 서버가 잰 시간과 0.5초 넘게 차이 나서 종 친 것이 거절됐을 때의 대사
const REJECTED_LINE = '어? 신호가 늦어서 방금 친 건 무효래.'
const LIMIT_MS = 3000
const SHOW_MS = 900
const LAST_MS = 600
const RING_MS = 150

// 점수가 어떻게 바뀌었는지로 이번 카드의 결과를 읽는다.
// matched: 두 카드가 맞는 짝이었는지. 답을 보낸 뒤에만 서버가 알려 준다. (FES-API-004)
function readResult(before, { matched, myScore, opponentScore }) {
  if (myScore > before.my) return { text: '딩!', good: true }
  if (myScore < before.my) return { text: '오타격', good: false }
  if (opponentScore > before.opponent) {
    return { text: '상대가 먼저!', good: false, theirs: '딩! 내가 먼저야.' }
  }
  if (opponentScore < before.opponent) {
    return { text: '상대 오타격', good: true, theirs: '앗, 손이 미끄러졌어.' }
  }
  // 점수가 그대로면 틀린 짝에 아무도 종을 치지 않은 것이다. 잘 참았다고 알려 준다.
  // 맞는 짝은 반드시 한쪽이 점수를 얻으므로 보통 여기까지 오지 않는다.
  return matched ? null : { text: '잘 참았어!', good: true }
}

export default function SpeedBellPlay({ match }) {
  const { content, contentAt, ids } = match
  const { roundId, roundNo, totalRounds, visibleCards } = content
  const play = useMatchPlay({
    match,
    submit: strikeSpeedBell,
    opening: OPENING,
    // 거절되면 같은 카드가 다시 나온다. 까닭을 모르면 고장처럼 보이므로 딸이 말해 준다.
    // 이미 답한 카드 같은 다른 오류는 지금 카드로 맞추기만 하면 되어 말하지 않는다.
    onRejected: ({ businessCode }) => {
      if (businessCode === 'INVALID_INPUT') play.say({ mine: REJECTED_LINE })
    },
  })
  // 이번 카드에 보낸 답과 결과. at이 지금 조회와 다르면 지난 카드의 것이다.
  const [turn, setTurn] = useState({ at: null })
  const [ringing, setRinging] = useState(false)

  const question = visibleCards.find(({ type }) => type === 'QUESTION')
  const answer = visibleCards.find(({ type }) => type === 'ANSWER')
  const now = turn.at === contentAt ? turn : { at: contentAt }
  const before = { my: content.myScore, opponent: content.opponentScore }
  const score = now.score ?? before

  const handleAnswered = (action) => (response) => {
    const result = readResult(before, response)
    const leftMs = Math.max(0, openRound(ids.matchId, roundId) + LIMIT_MS - Date.now())
    setTurn({
      at: contentAt,
      action,
      result,
      // 맞는 짝이었는지도 함께 적어 두었다가 결과 옆에 보여 준다.
      matched: response.matched,
      score: { my: response.myScore, opponent: response.opponentScore },
    })
    if (result?.theirs) play.say({ theirs: result.theirs })
    // 답이 받아들여졌으면 '무효' 대사를 거둔다. 그대로 두면 다음 카드까지 남아 헷갈린다.
    if (play.lines.mine.text === REJECTED_LINE) play.say({ mine: OPENING.mine })

    // 종을 쳤으면 3초가 찰 때까지, 안 쳤으면 결과를 읽을 만큼 보여 준다.
    const showMs = action === 'STRIKE' ? leftMs : result ? pace(SHOW_MS) : 0
    if (response.match.winner) play.finish(response, Math.max(pace(LAST_MS), showMs))
    else play.after(match.reload, showMs)
  }

  const send = (action) => {
    if (now.action || play.ended) return
    setTurn({ at: contentAt, action })
    play.answer(
      {
        roundId,
        cardId: answer.cardId,
        action,
        elapsedMs: Date.now() - openRound(ids.matchId, roundId),
      },
      handleAnswered(action),
    )
  }

  const strike = () => {
    if (now.action || play.ended) return
    setRinging(true)
    play.after(() => setRinging(false), pace(RING_MS))
    send('STRIKE')
  }

  const pass = useEffectEvent(() => send('PASS'))
  useEffect(() => {
    const leftMs = openRound(ids.matchId, roundId) + LIMIT_MS - Date.now()
    const timer = setTimeout(() => pass(), Math.max(0, leftMs))
    return () => clearTimeout(timer)
  }, [contentAt, ids.matchId, roundId])

  // 스페이스로도 종을 친다. 대화상자가 열려 있으면 그쪽 조작을 따른다.
  const handleKeyDown = useEffectEvent((event) => {
    if (event.code !== 'Space' || document.querySelector('[role="dialog"]')) return
    event.preventDefault()
    if (!event.repeat) strike()
  })
  useEffect(() => {
    const listen = (event) => handleKeyDown(event)
    document.addEventListener('keydown', listen)
    return () => document.removeEventListener('keydown', listen)
  }, [])

  return (
    <MatchFrame
      eventType="SPEED_BELL"
      match={match}
      play={play}
      score={score}
      counter={`${roundNo} / ${totalRounds}`}
    >
      <div className={styles.cards}>
        <div className={`${styles.card} ${styles.question}`}>{question?.text}</div>
        <FlipCard text={answer?.text} turnKey={contentAt} />
      </div>
      <button
        type="button"
        className={ringing ? `${styles.bell} ${styles.ringing}` : styles.bell}
        aria-label="종 치기"
        onClick={strike}
      >
        <Icon id="IC-42" className={styles.bellIcon} />
      </button>
      <div className={styles.key}>스페이스</div>
      <div className={styles.result} role="status">
        {now.result && (
          <>
            <b className={now.result.good ? styles.good : styles.bad}>{now.result.text}</b>
            {/* 왜 이런 결과가 나왔는지 알 수 있게 두 카드가 맞는 짝이었는지 알려 준다. */}
            <span className={styles.pair}>{now.matched ? '맞는 짝' : '틀린 짝'}</span>
          </>
        )}
        {play.failed && <RetryNotice onRetry={() => play.retry(handleAnswered(now.action))} />}
      </div>
    </MatchFrame>
  )
}

// 정답 카드. 지난 글자가 뒤집혀 사라진 뒤 새 글자가 펴진다.
function FlipCard({ text, turnKey }) {
  const [face, setFace] = useState({ turnKey, text, previous: '' })
  if (face.turnKey !== turnKey) setFace({ turnKey, text, previous: face.text })

  return (
    <div className={styles.flip}>
      <div
        key={`${face.turnKey}-out`}
        className={`${styles.card} ${styles.answer} ${styles.out}`}
        aria-hidden="true"
      >
        {face.previous}
      </div>
      <div key={face.turnKey} className={`${styles.card} ${styles.answer} ${styles.in}`}>
        {face.text}
      </div>
    </div>
  )
}
