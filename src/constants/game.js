// 서버 필드 이름과 화면에 보이는 이름·색·그림의 짝. 순서는 시안과 같다.
export const STATS = [
  { key: 'affection', name: '호감도', max: 100, color: 'var(--stat-love)' },
  { key: 'knowledge', name: '지식', max: 200, color: 'var(--stat-know)' },
  { key: 'logic', name: '논리', max: 200, color: 'var(--stat-logic)' },
  { key: 'agility', name: '순발력', max: 200, color: 'var(--stat-quick)' },
  { key: 'sensitivity', name: '감수성', max: 200, color: 'var(--stat-sense)' },
  { key: 'stress', name: '스트레스', max: 200, color: 'var(--stat-stress)' },
]

// yearly: 한 해 33칸 기준 균형형 횟수
export const ACTIVITIES = {
  FLASHCARD: { name: '플래시카드', kind: '교육', icon: 'IC-10', path: '/activity/flashcard', yearly: 6 },
  TRUE_FALSE: { name: '타이머 O/X', kind: '아르바이트', icon: 'IC-12', path: '/activity/ox', yearly: 7 },
  MULTIPLE_CHOICE: {
    name: '4지선다',
    kind: '아르바이트',
    icon: 'IC-11',
    path: '/activity/multiple-choice',
    yearly: 6,
  },
  SUBJECTIVE: {
    name: '주관식',
    kind: '아르바이트',
    icon: 'IC-13',
    path: '/activity/short-answer',
    yearly: 7,
  },
  REST: { name: '휴식', kind: '휴식', icon: 'IC-14', path: '/chat', yearly: 7 },
}

// face는 Daughter의 표정 이름
export const EMOTIONS = {
  NEUTRAL: { name: '평범', icon: 'IC-20', face: 'base' },
  HAPPY: { name: '행복', icon: 'IC-21', face: 'happy' },
  DEPRESSED: { name: '우울', icon: 'IC-22', face: 'sad' },
  ANGRY: { name: '화남', icon: 'IC-23', face: 'angry' },
}
