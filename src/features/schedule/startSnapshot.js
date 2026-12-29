// 행동을 시작할 때의 상태. 결과 화면에서 무엇이 달라졌는지 견줄 때 쓴다.
const KEY = 'pbs-slot-start'

export function saveStart(gameId, game, slot) {
  sessionStorage.setItem(
    KEY,
    JSON.stringify({
      gameId,
      slotId: slot.slotId,
      activityType: slot.activityType,
      documentId: slot.documentId ?? null,
      emotion: game.emotion,
      subjects: Object.fromEntries(
        game.subjects.map(({ documentId, progress }) => [
          documentId,
          { subtopicId: progress?.currentSubtopicId ?? null, completed: progress?.completed ?? 0 },
        ]),
      ),
    }),
  )
}

export function readStart(slotId) {
  const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
  return saved?.slotId === slotId ? saved : null
}
