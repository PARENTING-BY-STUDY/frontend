import { useState } from 'react'
import { readProgress, saveProgress } from '../api/matchProgressMock'
import { pace } from '../../../store/paceStore'

// 핀포인트·워드 퍼즐의 문항 번호와 점수.
// showMs를 주면 결과를 그만큼 보여 준 뒤 저절로 다음으로 넘어간다. (워드 퍼즐)
// showMs를 주지 않으면 goNext를 부를 때까지 결과를 계속 보여 준다. (핀포인트: 해설을 읽을 시간)
export function useRoundProgress({ match, play, showMs }) {
  const { matchId } = match.ids
  const [progress, setProgress] = useState(() => readProgress(matchId))
  const [answeredAt, setAnsweredAt] = useState(null)
  // 채점을 마치고 다음으로 넘어가기를 기다리는 응답. 기다리는 것이 없으면 null
  const [waiting, setWaiting] = useState(null)

  const answered = (response) => {
    const { wins, losses } = response.match.score
    const score = { my: wins, opponent: losses }
    setAnsweredAt(match.contentAt)
    setProgress((current) => ({ ...current, ...score }))

    // 승자가 없으면 다음 문항이 있다. 해설을 보다가 나가도 이어지도록 번호와 점수를 바로 적어 둔다.
    const next = response.match.winner
      ? null
      : saveProgress(matchId, { ...score, no: progress.no + 1 })

    if (showMs === undefined) setWaiting({ response, next })
    else moveOn({ response, next }, pace(showMs))
  }

  // delay만큼 기다린 뒤, 경기가 끝났으면 승패를 알리고 아니면 다음 문항을 불러온다.
  const moveOn = ({ response, next }, delay) => {
    if (!next) {
      play.finish(response, delay)
      return
    }
    play.after(async () => {
      await match.reload()
      setProgress(next)
    }, delay)
  }

  // 결과를 다 본 뒤 버튼으로 넘어갈 때 쓴다. 먼저 비워서 두 번 눌러도 한 번만 넘어간다.
  const goNext = () => {
    if (!waiting) return
    setWaiting(null)
    moveOn(waiting, 0)
  }

  return {
    progress,
    answered,
    goNext,
    waiting: waiting !== null,
    // 방금 답한 문항이 이 경기의 마지막 문항이었는지
    last: waiting !== null && waiting.next === null,
    locked: play.answering || play.ended || answeredAt === match.contentAt,
  }
}
