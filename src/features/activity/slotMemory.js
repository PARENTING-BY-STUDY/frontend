// 새로고침해도 이어지도록, 서버가 돌려주지 않는 진행 표시(문항별 정오, 카드 선택)를 칸마다 적어 둔다.
const storageKey = (slotId) => `pbs-slot:${slotId}`

export function readSlotMemory(slotId) {
  return { marks: [], hintUsed: false, ...JSON.parse(sessionStorage.getItem(storageKey(slotId)) ?? '{}') }
}

export function writeSlotMemory(slotId, memory) {
  sessionStorage.setItem(storageKey(slotId), JSON.stringify(memory))
}

export function clearSlotMemory(slotId) {
  sessionStorage.removeItem(storageKey(slotId))
}
