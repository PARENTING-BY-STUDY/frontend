import { useEffect, useEffectEvent, useState } from 'react'
import RetryNotice from '../../../components/RetryNotice'
import { submitSpeedBingo } from '../api/festivalApi'
import { openRound } from '../api/matchProgressMock'
import { rivalMarks } from '../api/rivalBoardMock'
import { useMatchPlay } from '../hooks/useMatch'
import BingoBoard from './BingoBoard'
import MatchFrame from './MatchFrame'
import RivalBingoBoard from './RivalBingoBoard'
import { pace } from '../../../store/paceStore'
import styles from './SpeedBingoPlay.module.css'

const OPENING = { mine: '설명 보고 한 번에 고른다.', theirs: '읽는 속도부터 다를걸.', delay: 400 }
const LIMIT_MS = 5000
const HIT_MS = 350
const MISS_MS = 900
const LAST_MS = 300

const boardOf = ({ ids, content, contentAt }) => {
  const { cells, currentRound, answeredCount, myLines, opponentLines } = content
  return {
    at: contentAt,
    cells,
    round: currentRound,
    openedAt: currentRound ? openRound(ids.matchId, currentRound.roundId) : null,
    answeredCount,
    myLines,
    opponentLines,
    rivalCells: rivalMarks(ids.matchId, { opponentLines, answeredCount }),
    locked: false,
    missedId: null,
  }
}

export default function SpeedBingoPlay({ match }) {
  const { matchId } = match.ids
  const play = useMatchPlay({ match, submit: submitSpeedBingo, opening: OPENING })
  const [board, setBoard] = useState(() => boardOf(match))
  const [now, setNow] = useState(() => Date.now())

  // 문항을 다시 조회했으면 서버 내용으로 맞춘다.
  if (board.at !== match.contentAt) setBoard(boardOf(match))

  const { round, openedAt, cells, answeredCount } = board
  const locked = board.locked || play.ended || !round
  const leftMs = round ? Math.min(LIMIT_MS, Math.max(0, openedAt + LIMIT_MS - now)) : 0

  // 상대의 결과는 다음 설명으로 넘어갈 때 함께 보여 준다.
  const revealRival = ({ opponentLines }) => {
    const answered = answeredCount + 1
    return {
      answeredCount: answered,
      opponentLines,
      rivalCells: rivalMarks(matchId, { opponentLines, answeredCount: answered }),
    }
  }

  const handleAnswered = (cellId) => (response) => {
    const { correct, myLines, nextRound, match: ended } = response
    const missed = cellId !== null && !correct
    const showMs = pace(correct ? HIT_MS : missed ? MISS_MS : 0)
    // 다음 설명의 5초는 서버가 이 답을 받은 때부터 흐른다.
    const nextOpenedAt = nextRound ? openRound(matchId, nextRound.roundId) : null

    if (missed) play.say({ mine: '앗… 이번 문제는 놓쳤다.' })
    setBoard((current) => ({
      ...current,
      myLines,
      missedId: missed ? cellId : null,
      cells: correct
        ? current.cells.map((cell) => (cell.cellId === cellId ? { ...cell, marked: true } : cell))
        : current.cells,
      // 경기가 끝나면 상대 결과만 더하고 문항 번호는 그대로 둔다.
      ...(ended.winner ? { ...revealRival(response), answeredCount: current.answeredCount } : null),
    }))

    if (ended.winner) {
      play.finish(response, Math.max(pace(LAST_MS), showMs))
      return
    }
    play.after(() => {
      setNow(Date.now())
      setBoard((current) => ({
        ...current,
        ...revealRival(response),
        round: nextRound,
        openedAt: nextOpenedAt,
        locked: false,
        missedId: null,
      }))
    }, showMs)
  }

  const [sentCellId, setSentCellId] = useState(null)
  const submit = (cellId) => {
    if (locked) return
    setSentCellId(cellId)
    setBoard((current) => ({ ...current, locked: true }))
    play.answer(
      { roundId: round.roundId, cellId, elapsedMs: Date.now() - openedAt },
      handleAnswered(cellId),
    )
  }

  const tick = useEffectEvent(() => {
    const time = Date.now()
    setNow(time)
    if (round && time - openedAt >= LIMIT_MS) submit(null)
  })
  useEffect(() => {
    if (play.ended) return undefined
    const timer = setInterval(() => tick(), 100)
    return () => clearInterval(timer)
  }, [play.ended])

  return (
    <MatchFrame
      eventType="SPEED_BINGO"
      match={match}
      play={play}
      score={{ my: board.myLines, opponent: board.opponentLines }}
      counter={
        round && `${Math.min(cells.length, answeredCount + 1)} / ${cells.length} · ${Math.ceil(leftMs / 1000)}초`
      }
      aside={<RivalBingoBoard marks={board.rivalCells} />}
    >
      <div className={styles.clue} aria-live="polite">
        {round?.text}
      </div>
      <div className={styles.time}>
        <i style={{ width: `${(leftMs / LIMIT_MS) * 100}%` }} />
      </div>
      <BingoBoard cells={cells} missedId={board.missedId} disabled={locked} onPick={submit} />
      {play.failed && (
        <div className={styles.failed}>
          <RetryNotice onRetry={() => play.retry(handleAnswered(sentCellId))} />
        </div>
      )}
    </MatchFrame>
  )
}
