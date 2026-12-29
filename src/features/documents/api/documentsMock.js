// 서버가 아직 주지 않는 값과 기능의 임시 데이터. 값은 시안의 예시다.
import { ApiError } from '../../../api/apiError'

const removed = new Set()
const uploadedSizes = new Map()
const FILE_INFOS = [
  { pages: 26, megabytes: 1.3 },
  { pages: 96, megabytes: 1.4 },
]

// TODO(DOC-API-002): backend에 과목 삭제가 없어 이 기기 화면에서만 숨긴다. 서버의 보관 개수는 줄지 않는다.
export async function deleteDocument({ documentId, status }) {
  if (status === 'QUEUED' || status === 'PROCESSING') {
    throw new ApiError({
      statusCode: 409,
      businessCode: 'DOCUMENT_PROCESSING',
      message: '자료를 처리하는 중입니다.',
    })
  }
  removed.add(documentId)
  return { documentId, archivedNoteId: null }
}

export function withoutRemoved(list) {
  const documents = list.documents.filter(({ documentId }) => !removed.has(documentId))
  const hidden = list.documents.length - documents.length
  return { ...list, documents, limit: { ...list.limit, count: list.limit.count - hidden } }
}

// TODO(DOC-API-001): documents[].pageCount, documents[].fileSize
export function fileInfoOf(documentId, index) {
  const megabytes = uploadedSizes.get(documentId)
  return megabytes === undefined ? FILE_INFOS[index % FILE_INFOS.length] : { megabytes }
}

// 방금 올린 파일은 실제 용량을 안다.
export const rememberSize = (documentId, megabytes) => uploadedSizes.set(documentId, megabytes)

// TODO(DOC-API-017): 단계별 결과 개수
export const STEP_RESULTS = ['26쪽 · 조각 84개', '개념 31개 · 관계 46개', '정리 노트 8편 · 문제 120개']

// TODO(DOC-API-017): 연차별 과정
export const YEARS = [
  { year: 1, title: '주기율표 읽기', source: '4.1 · 2~16쪽' },
  { year: 2, title: '원자 반지름', source: '4.2 · 17~18쪽' },
  { year: 3, title: '이온화 에너지', source: '4.2 · 19~22쪽' },
  { year: 4, title: '전자 친화도', source: '4.2 · 23쪽' },
  { year: 5, title: '전기 음성도', source: '4.2 · 24~25쪽' },
  { year: 6, title: '주기적 성질 종합', source: '4.2 · 26쪽' },
]

// TODO(DOC-API-017): subtopics[].year, pages, concepts. 순서대로 1년차 소주제에 붙인다.
export const SUBTOPIC_DETAILS = [
  { pages: '2쪽', concepts: ['족·주기·영역', '원소 118종'] },
  { pages: '3쪽', concepts: ['멘델레예프', '원자 번호 순 배열'] },
  { pages: '4~5쪽', concepts: ['세로 족', '가로 주기'] },
  { pages: '6쪽', concepts: ['1·2족, 13~18족'] },
  { pages: '7~8쪽', concepts: ['3~12족', 'd 구역'] },
  { pages: '9~10쪽', concepts: ['기술 활용', '재활용·정제'] },
  { pages: '11~13쪽', concepts: ['금속 원소', '비금속 원소'] },
  { pages: '14~16쪽', concepts: ['준금속', '주기율표 특이점'] },
]

// TODO(DOC-API-017): 소주제 사이의 선행 관계 [앞, 뒤]
export const SUBTOPIC_LINKS = [
  [0, 1],
  [1, 3],
  [0, 2],
  [2, 4],
  [3, 5],
  [4, 6],
  [5, 7],
  [4, 5],
]
