import { linesOf } from '../bingoLines'
import { readProgress, saveProgress } from './matchProgressMock'

const ALL_BOARDS = Array.from({ length: 512 }, (_, bits) =>
  Array.from({ length: 9 }, (_, cell) => cell).filter((cell) => bits & (1 << cell)),
)

// 경기와 문항마다 늘 같은 순서로 섞기 위한 값
const scoreOf = (seed, text) =>
  [...`${seed}/${text}`].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 100003, 7)

// TODO(FES-API-013, 002): 상대가 맞힌 칸. 응답에 줄 수만 있어 줄 수에 맞는 칸을 임시로 만든다.
// 이미 보인 칸은 그대로 두고, 맞힌 칸 수는 지금까지 푼 문항 수를 넘지 않는다.
export function rivalMarks(matchId, { opponentLines, answeredCount }) {
  const { marks, marksAt = 0 } = readProgress(matchId)
  if (answeredCount <= marksAt && linesOf(marks).length === opponentLines) return marks

  const candidates = ALL_BOARDS.filter(
    (board) =>
      board.length <= answeredCount &&
      marks.every((cell) => board.includes(cell)) &&
      linesOf(board).length === opponentLines,
  )
  if (candidates.length === 0) return marks

  // 줄이 그대로면 두 문항에 한 번꼴로 한 칸을 더하고, 줄이 늘면 가장 적은 칸으로 맞춘다.
  const smallest = Math.min(...candidates.map((board) => board.length))
  const grows = smallest === marks.length && scoreOf(matchId, answeredCount) % 2 === 0
  const size = grows ? smallest + 1 : smallest
  const sized = candidates.filter((board) => board.length === size)
  const pool = sized.length > 0 ? sized : candidates.filter((board) => board.length === smallest)
  const next = pool[scoreOf(matchId, `${answeredCount}#`) % pool.length]
  saveProgress(matchId, { marks: next, marksAt: answeredCount })
  return next
}
