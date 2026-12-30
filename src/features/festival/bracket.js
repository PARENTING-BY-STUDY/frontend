// 토너먼트 진행 순서(8강 → 4강 → 결승). 아래 rounds·opened의 0, 1, 2번이 이 순서와 같다.
const ROUND_ORDER = ['QUARTER_FINAL', 'SEMI_FINAL', 'FINAL']

// TODO(FES-API-008): 참가자 중 딸을 알려 주는 필드가 없어 이름으로 찾는다.
// 상대 후보와 딸의 이름이 같으면 이름만으로는 구분할 수 없다.
// 서버는 상대끼리의 경기 승자를 대진을 만들 때 바로 정하므로,
// 아직 승자가 없는 경기는 딸이 치를 경기뿐이다. 그 경기에 있는 쪽을 딸로 본다.
// 남은 한계: 이름이 같은 상대와 직접 맞붙거나 모든 경기가 끝난 뒤에는 둘을 구분할 수 없어 먼저 나온 쪽을 쓴다.
const findDaughterId = ({ entrants, matches }, daughterName) => {
  // 딸과 이름이 같은 참가자를 모두 모은다. 보통은 딸 한 명뿐이다.
  const sameNames = entrants.filter(({ name }) => name === daughterName)
  // 아직 끝나지 않은 경기, 곧 딸이 치를 경기다. 탈락했거나 우승했으면 없다.
  const playing = matches.find((match) => !match.winner)
  // 그 경기에 있는 사람을 먼저 고르고, 없으면 이름이 같은 첫 번째 사람을 쓴다.
  const daughter =
    sameNames.find(({ entrantId }) => playing?.sides.includes(entrantId)) ?? sameNames[0]
  // 이름이 맞는 참가자가 없으면 null을 돌려준다.
  return daughter?.entrantId ?? null
}

// 대진 응답을 화면에 쓰는 모양으로 바꾼다.
// 다른 참가자의 결과는 그 라운드의 딸 경기가 끝난 뒤에 보여 준다.
// 반환값
// - current: 딸이 지금 치를 경기. 없으면 null
// - rivalNameIn: 경기를 넣으면 상대 이름을 돌려주는 함수
// - columns: 8강 8칸, 4강 4칸, 결승 2칸. 아직 정해지지 않았거나 공개 전인 칸은 null
// - champion: 우승자 정보 { name }. 딸이 치른 결승이 끝나야 채워지고, 그 전이나 딸이 먼저 탈락했으면 null
export function readBracket({ entrants, matches }, daughterName) {
  const daughterId = findDaughterId({ entrants, matches }, daughterName)
  // 참가자 ID를 이름으로 바꾼다.
  const nameOf = (entrantId) =>
    entrants.find((entrant) => entrant.entrantId === entrantId)?.name ?? ''
  // 딸이 나오는 경기인지 확인한다.
  const isMine = ({ sides }) => sides.includes(daughterId)
  // 경기의 두 참가자 중 딸이 아닌 쪽의 이름을 찾는다.
  const rivalNameIn = (match) => nameOf(match.sides.find((id) => id !== daughterId))

  // 딸의 경기 중 아직 승자가 없는 경기가 지금 치를 경기다.
  const current = matches.find((match) => isMine(match) && !match.winner) ?? null
  // 경기를 8강·4강·결승으로 나눈다.
  const rounds = ROUND_ORDER.map((round) => matches.filter((match) => match.round === round))
  // 라운드별 결과 공개 여부. 딸의 경기가 끝난 라운드만 true다.
  const opened = rounds.map((list) => list.some((match) => isMine(match) && match.winner))

  // 대진표 한 칸에 그릴 정보를 만든다. 참가자가 정해지지 않은 칸은 null이다.
  const slot = (entrantId, roundIndex) => {
    if (!entrantId) return null
    const match = rounds[roundIndex].find(({ sides }) => sides.includes(entrantId))
    return {
      entrantId,
      name: nameOf(entrantId),
      // 딸의 칸인지
      mine: entrantId === daughterId,
      // 지금 치를 경기의 칸인지
      current: Boolean(current) && match === current,
      // 이 라운드에서 졌는지. 결과를 공개하기 전에는 졌다고 표시하지 않는다.
      out: opened[roundIndex] && Boolean(match?.winner) && match.winner !== entrantId,
    }
  }
  // 라운드의 승자 ID를 count개 돌려준다. 공개 전이면 모두 null이다.
  const winnersOf = (roundIndex, count) =>
    Array.from({ length: count }, (_, index) =>
      opened[roundIndex] ? (rounds[roundIndex][index]?.winner ?? null) : null,
    )
  // 결승(2번 라운드)의 승자가 우승자다.
  const champion = winnersOf(2, 1)[0]

  return {
    current,
    rivalNameIn,
    columns: [
      // 8강: 네 경기의 참가자 8명
      rounds[0].flatMap(({ sides }) => sides).map((id) => slot(id, 0)),
      // 4강: 8강 승자 4명
      winnersOf(0, 4).map((id) => slot(id, 1)),
      // 결승: 4강 승자 2명
      winnersOf(1, 2).map((id) => slot(id, 2)),
    ],
    champion: champion && { name: nameOf(champion) },
  }
}
