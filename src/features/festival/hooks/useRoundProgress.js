import { useState } from 'react'
import { readProgress, saveProgress } from '../api/matchProgressMock'
import { pace } from '../../../store/paceStore'

// 핀포인트·워드 퍼즐의 문항 번호와 점수. 결과를 showMs만큼 보여 준 뒤 다음 문항을 불러온다.
export function useRoundProgress({ match, play, showMs }) {
  const { matchId } = match.ids
  const [progress, setProgress] = useState(() => readProgress(matchId))
  const [answeredAt, setAnsweredAt] = useState(null)

  const answered = (response) => {
    const { wins, losses } = response.match.score
    const score = { my: wins, opponent: losses }
    setAnsweredAt(match.contentAt)
    setProgress((current) => ({ ...current, ...score }))

    if (response.match.winner) {
      play.finish(response, pace(showMs))
      return
    }
    const next = saveProgress(matchId, { ...score, no: progress.no + 1 })
    play.after(async () => {
      await match.reload()
      setProgress(next)
    }, pace(showMs))
  }

  return {
    progress,
    answered,
    locked: play.answering || play.ended || answeredAt === match.contentAt,
  }
}
