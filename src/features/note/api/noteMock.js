// TODO(DOC-API-015): chapters[].title - 장(소주제) 제목. 지금은 시안의 과목별 예시 제목을 쓴다.
const CHAPTER_TITLES = {
  국어: ['시의 화자', '비유와 상징', '설명문의 짜임', '논증의 구조'],
  영어: ['be동사와 일반동사', '관계대명사', '현재완료', '수동태'],
  수학: ['소인수분해', '정수와 유리수', '일차방정식', '좌표평면'],
}

export const chapterTitle = (subject, no) => CHAPTER_TITLES[subject]?.[no - 1] ?? `소주제 ${no}`
