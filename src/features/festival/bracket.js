const ROUND_ORDER = ['QUARTER_FINAL', 'SEMI_FINAL', 'FINAL']

// TODO(FES-API-008): 참가자 중 딸을 알려 주는 필드가 없어 이름으로 찾는다.
const findDaughterId = (entrants, daughterName) =>
  entrants.find(({ name }) => name === daughterName)?.entrantId ?? null

// 대진 응답을 화면에 쓰는 모양으로 바꾼다.
// 다른 참가자의 결과는 그 라운드의 딸 경기가 끝난 뒤에 보여 준다.
export function readBracket({ entrants, matches }, daughterName) {
  const daughterId = findDaughterId(entrants, daughterName)
  const nameOf = (entrantId) =>
    entrants.find((entrant) => entrant.entrantId === entrantId)?.name ?? ''
  const isMine = ({ sides }) => sides.includes(daughterId)
  const rivalNameIn = (match) => nameOf(match.sides.find((id) => id !== daughterId))

  const current = matches.find((match) => isMine(match) && !match.winner) ?? null
  const rounds = ROUND_ORDER.map((round) => matches.filter((match) => match.round === round))
  const opened = rounds.map((list) => list.some((match) => isMine(match) && match.winner))

  const slot = (entrantId, roundIndex) => {
    if (!entrantId) return null
    const match = rounds[roundIndex].find(({ sides }) => sides.includes(entrantId))
    return {
      entrantId,
      name: nameOf(entrantId),
      mine: entrantId === daughterId,
      current: Boolean(current) && match === current,
      out: opened[roundIndex] && Boolean(match?.winner) && match.winner !== entrantId,
    }
  }
  const winnersOf = (roundIndex, count) =>
    Array.from({ length: count }, (_, index) =>
      opened[roundIndex] ? (rounds[roundIndex][index]?.winner ?? null) : null,
    )
  const champion = winnersOf(2, 1)[0]

  return {
    current,
    rivalNameIn,
    columns: [
      rounds[0].flatMap(({ sides }) => sides).map((id) => slot(id, 0)),
      winnersOf(0, 4).map((id) => slot(id, 1)),
      winnersOf(1, 2).map((id) => slot(id, 2)),
    ],
    champion: champion && { name: nameOf(champion) },
  }
}
