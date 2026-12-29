// 과목 책갈피의 그림(BM-02a~e)과 달력 리본 색. 과목 순서대로 돌려 쓴다.
const COLORS = ['#8e3344', '#55667b', '#6f8a52', '#7a6b2a', '#7a4a2a']
const BOOKMARKS = import.meta.glob('../../assets/images/props/BM-02*.webp', {
  eager: true,
  import: 'default',
})

const stateOf = ({ status, locked }, progress) => {
  if (locked) return 'locked'
  if (status === 'QUEUED' || status === 'PROCESSING') return 'processing'
  if (!progress?.currentSubtopicId && (progress?.completed ?? 0) === 0) return 'waiting'
  return progress.completed >= progress.total ? 'finished' : 'learning'
}

// 자료 목록과 딸의 진도를 합친다. 처리에 실패한 자료는 과목이 아니다.
export function toSubjects(documents, game) {
  const progressOf = new Map(game.subjects.map(({ documentId, progress }) => [documentId, progress]))
  return documents
    .filter(({ status, locked }) => locked || ['QUEUED', 'PROCESSING', 'READY'].includes(status))
    .map((document, index) => {
      const progress = progressOf.get(document.documentId) ?? null
      const total = progress?.total ?? 0
      return {
        id: document.documentId,
        name: document.title,
        state: stateOf(document, progress),
        color: COLORS[index % COLORS.length],
        bookmark: BOOKMARKS[`../../assets/images/props/BM-02${'abcde'[index % 5]}.webp`],
        no: Math.min((progress?.completed ?? 0) + 1, Math.max(total, 1)),
        total,
      }
    })
}
