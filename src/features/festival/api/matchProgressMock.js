// 서버 응답에 없는 경기 진행 정보를 이 탭에 적어 둔다. 나갔다 와도 이어서 보이게 한다.
// TODO(FES-API-014, 016): 문항 번호와 현재 점수. 생기면 no·my·opponent를 응답 값으로 바꾼다.
// TODO(FES-API-013, 015): 문항이 열린 시각이나 남은 시간. 생기면 openedAt을 응답 값으로 바꾼다.
const storageKey = (matchId) => `pbs-festival-${matchId}`
const EMPTY = { no: 1, my: 0, opponent: 0, opened: null, marks: [] }

export function readProgress(matchId) {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(storageKey(matchId))) }
  } catch {
    return EMPTY
  }
}

export function saveProgress(matchId, changes) {
  const next = { ...readProgress(matchId), ...changes }
  sessionStorage.setItem(storageKey(matchId), JSON.stringify(next))
  return next
}

export const clearProgress = (matchId) => sessionStorage.removeItem(storageKey(matchId))

// 문항이 화면에 처음 열린 시각. 같은 문항을 다시 열면 처음 시각을 그대로 쓴다.
export function openRound(matchId, roundId) {
  const { opened } = readProgress(matchId)
  if (opened?.roundId === roundId) return opened.at
  const at = Date.now()
  saveProgress(matchId, { opened: { roundId, at } })
  return at
}
