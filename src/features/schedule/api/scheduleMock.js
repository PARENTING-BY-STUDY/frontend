// TODO(CHR-API-003): yearlyActivityCounts - 올해 행동별 횟수
export const YEARLY_COUNTS = {
  FLASHCARD: 2,
  TRUE_FALSE: 2,
  MULTIPLE_CHOICE: 1,
  SUBJECTIVE: 2,
  REST: 2,
}

// TODO(GAM-API): 남은 무료 힌트 { remaining, max }
export const HINTS = { remaining: 2, max: 2 }

// TODO(CHR-API-003): subjects[].progress.currentSubtopicTitle - 지금 배우는 소주제 제목
const SUBTOPIC_TITLES = {
  국어: ['시의 화자', '비유와 상징', '설명문의 짜임', '논증의 구조'],
  영어: ['be동사와 일반동사', '관계대명사', '현재완료', '수동태'],
  수학: ['소인수분해', '정수와 유리수', '일차방정식', '좌표평면'],
}

export const subtopicTitle = (subject, no) => SUBTOPIC_TITLES[subject]?.[no - 1] ?? `소주제 ${no}`

// TODO(SCH-API-004): POST /v1/games/{gameId}/subjects/{documentId}/subtopic-advances
// 서버에 아직 없어 성공한 것처럼 응답한다. 실제 진도는 바뀌지 않는다.
export async function advanceSubtopic({ documentId, expectedCurrentSubtopicId }) {
  return { documentId, currentSubtopicId: expectedCurrentSubtopicId }
}
