// 디버그 패널에서 쓰는 스탯 프리셋, 엔딩 조건표, 딸 외형 옵션

export const STAT_PRESETS = [
  {
    name: '여왕 직전',
    values: { affection: 82, knowledge: 155, logic: 155, agility: 155, sensitivity: 155, stress: 40 },
  },
  {
    name: '마왕 직전',
    values: { affection: 18, knowledge: 120, logic: 110, agility: 60, sensitivity: 40, stress: 170 },
  },
  {
    name: '왕궁마법사',
    values: { affection: 60, knowledge: 180, logic: 120, agility: 70, sensitivity: 70, stress: 50 },
  },
  {
    name: '재상 직전',
    values: { affection: 75, knowledge: 135, logic: 150, agility: 80, sensitivity: 80, stress: 45 },
  },
  {
    name: '기사 직전',
    values: { affection: 55, knowledge: 80, logic: 80, agility: 175, sensitivity: 60, stress: 95 },
  },
  {
    name: '작가',
    values: { affection: 70, knowledge: 115, logic: 60, agility: 50, sensitivity: 178, stress: 70 },
  },
  {
    name: '가정교사',
    values: { affection: 68, knowledge: 125, logic: 70, agility: 60, sensitivity: 105, stress: 60 },
  },
  {
    name: '균형형 80%',
    values: { affection: 66, knowledge: 152, logic: 129, agility: 137, sensitivity: 134, stress: 60 },
  },
  {
    name: '스트레스 200',
    values: { affection: 40, knowledge: 60, logic: 60, agility: 60, sensitivity: 60, stress: 200 },
  },
  {
    name: '안정 초기화',
    values: { affection: 60, knowledge: 30, logic: 30, agility: 30, sensitivity: 30, stress: 0 },
  },
]

// 기획서 5-2 기준 엔딩 10종 조건 미리보기 (최종 판정은 서버가 수행한다)
// ok 값: true(충족), false(미충족), null(메인 조회에 없어 서버 판정으로만 확인 가능)
export const ENDINGS = [
  {
    key: 'demon',
    job: '마왕',
    grade: 'S',
    paid: true,
    conditions: (stats, runawayCount) => [
      { label: '지식·논리 중 100+', ok: Math.max(stats.knowledge, stats.logic) >= 100 },
      {
        label: '호감도 ≤20 & 스트레스 160+ 또는 가출 2회+ & 스트레스 140+',
        ok:
          (stats.affection <= 20 && stats.stress >= 160) ||
          (runawayCount >= 2 && stats.stress >= 140),
      },
    ],
  },
  {
    key: 'queen',
    job: '여왕',
    grade: 'S',
    paid: true,
    conditions: (stats) => [
      { label: '지식 150+', ok: stats.knowledge >= 150 },
      { label: '논리 150+', ok: stats.logic >= 150 },
      { label: '순발력 150+', ok: stats.agility >= 150 },
      { label: '감수성 150+', ok: stats.sensitivity >= 150 },
      { label: '호감도 78+', ok: stats.affection >= 78 },
    ],
  },
  {
    key: 'mage',
    job: '왕궁마법사',
    grade: 'A',
    paid: true,
    conditions: (stats) => [
      { label: '지식 175+', ok: stats.knowledge >= 175 },
      { label: '논리 115+', ok: stats.logic >= 115 },
    ],
  },
  {
    key: 'chancellor',
    job: '재상',
    grade: 'A',
    paid: true,
    conditions: (stats) => [
      { label: '논리 145+', ok: stats.logic >= 145 },
      { label: '지식 130+', ok: stats.knowledge >= 130 },
      { label: '호감도 70+', ok: stats.affection >= 70 },
      { label: '스트레스 50 이하', ok: stats.stress <= 50 },
    ],
  },
  {
    key: 'judge',
    job: '재판관',
    grade: 'B',
    paid: true,
    conditions: (stats) => [
      { label: '논리 155+', ok: stats.logic >= 155 },
      { label: '순발력 115+', ok: stats.agility >= 115 },
      { label: '수확제 A+ 4회 또는 핀포인트 80%+ (서버)', ok: null },
    ],
  },
  {
    key: 'knight',
    job: '기사',
    grade: 'C',
    paid: true,
    conditions: (stats) => [
      { label: '순발력 170+', ok: stats.agility >= 170 },
      { label: '스트레스 110 이하', ok: stats.stress <= 110 },
    ],
  },
  {
    key: 'writer',
    job: '작가',
    grade: 'D',
    paid: false,
    conditions: (stats) => [
      { label: '감수성 175+', ok: stats.sensitivity >= 175 },
      { label: '지식 110+', ok: stats.knowledge >= 110 },
    ],
  },
  {
    key: 'tutor',
    job: '가정교사',
    grade: 'D',
    paid: false,
    conditions: (stats) => [
      { label: '지식 120+', ok: stats.knowledge >= 120 },
      { label: '감수성 100+', ok: stats.sensitivity >= 100 },
      { label: '호감도 65+', ok: stats.affection >= 65 },
    ],
  },
  {
    key: 'farmer',
    job: '농부',
    grade: 'E',
    paid: false,
    conditions: (stats) => [
      { label: '아르바이트 90회+ (서버)', ok: null },
      { label: '스트레스 100 이하', ok: stats.stress <= 100 },
    ],
  },
  {
    key: 'jobless',
    job: '무직',
    grade: 'F',
    paid: false,
    conditions: () => [{ label: '상위 진로 미충족', ok: true }],
  },
]

export function evaluateEndings(game, subscribed) {
  if (!game?.stats) return { rows: [], top: null, give: null, locked: null }
  const runawayCount = game.runaway?.count ?? 0
  const rows = ENDINGS.map((ending) => {
    const conditions = ending.conditions(game.stats, runawayCount)
    const met = conditions.every(({ ok }) => ok === true)
    const maybe = !met && conditions.every(({ ok }) => ok !== false)
    return { ...ending, conditions, met, maybe }
  })
  const top = rows.find((row) => row.met) ?? null
  const give = rows.find((row) => row.met && (subscribed || !row.paid)) ?? null
  const locked = top && give && top.key !== give.key ? top : null
  return { rows, top, give, locked }
}

export const AGE_OPTIONS = [
  { value: null, label: '자동' },
  { value: 12, label: '12~13세 (CH-12)' },
  { value: 14, label: '14~15세 (CH-14)' },
  { value: 16, label: '16~17세 (CH-16)' },
]

export const FACE_OPTIONS = [
  { value: null, label: '자동' },
  { value: 'base', label: '평범' },
  { value: 'happy', label: '행복' },
  { value: 'sad', label: '우울' },
  { value: 'angry', label: '화남' },
]

export const WEAR_OPTIONS = [
  { value: null, label: '자동' },
  { value: 'basic', label: '기본' },
  { value: 'summer', label: '여름 (14세)' },
  { value: 'trail', label: '나들이' },
]

export const HAIR_OPTIONS = [
  { value: null, label: '자동' },
  { value: 'wave-braid', label: '웨이브 땋기' },
  { value: 'bob', label: '단발' },
  { value: 'pony', label: '포니테일' },
  { value: 'twin', label: '트윈테일' },
  { value: 'halfup', label: '반묶음' },
]

export const BAG_OPTIONS = [
  { value: null, label: '자동' },
  { value: true, label: '착용' },
  { value: false, label: '해제' },
]

export const SCREEN_GROUP_NAMES = {
  A: '인증 · 시작',
  B: '육성 · 일정',
  C: '학습 활동',
  D: '대화',
  E: '수확제',
  F: '이벤트 · 설정',
}
