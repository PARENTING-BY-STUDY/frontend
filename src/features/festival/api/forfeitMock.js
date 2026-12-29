import { PLACE_BY_LOST_ROUND } from '../constants'

const REWARDS = {
  RUNNER_UP: { grade: 'A', statBonus: 2, gold: 450 },
  SEMI_FINAL_OUT: { grade: 'B', statBonus: 1, gold: 300 },
  QUARTER_FINAL_OUT: { grade: 'C', statBonus: 0, gold: 150 },
}
const STATS = {
  SPEED_BINGO: 'KNOWLEDGE',
  PINPOINT: 'LOGIC',
  SPEED_BELL: 'AGILITY',
  WORD_PUZZLE: 'SENSITIVITY',
}
const forfeited = new Map()
const keyOf = ({ gameId, year }) => `${gameId}/${year}`

// TODO(FES-API-011): 서버에 기권이 생기면 POST /matches/{matchId}/forfeits로 바꾸고 이 파일을 지운다.
// 새로고침하면 기권한 기록이 사라진다.
export async function forfeitMatch(match, { round, eventType, score }) {
  const place = PLACE_BY_LOST_ROUND[round]
  const response = {
    match: { matchId: match.matchId, round, winner: 'OPPONENT', score },
    nextMatch: null,
    result: { place, ...REWARDS[place], stat: STATS[eventType], nextMonth: 11 },
  }
  forfeited.set(keyOf(match), response)
  return response
}

// 기권한 결과를 종목·대진 조회 응답에 덧씌운다.
export function withForfeitEvents(festival, events) {
  const record = forfeited.get(keyOf(festival))
  if (!record || events.result) return events
  return { ...events, festivalState: 'COMPLETED', contentState: null, result: record.result }
}

export function withForfeitBracket(festival, bracket, daughterName) {
  const record = forfeited.get(keyOf(festival))
  if (!record) return bracket
  const daughterId = bracket.entrants.find(({ name }) => name === daughterName)?.entrantId
  return {
    ...bracket,
    matches: bracket.matches.map((match) =>
      match.matchId === record.match.matchId && !match.winner
        ? { ...match, winner: match.sides.find((id) => id !== daughterId) }
        : match,
    ),
  }
}
