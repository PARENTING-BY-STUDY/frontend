// 서버가 아직 주지 않는 값의 임시 데이터. 값은 시안의 예시다.
const uploadedSizes = new Map()
const FILE_INFOS = [
  { pages: 26, megabytes: 1.3 },
  { pages: 96, megabytes: 1.4 },
]

// TODO(DOC-API-001): documents[].pageCount, documents[].fileSize
export function fileInfoOf(documentId, index) {
  const megabytes = uploadedSizes.get(documentId)
  return megabytes === undefined ? FILE_INFOS[index % FILE_INFOS.length] : { megabytes }
}

// 방금 올린 파일은 실제 용량을 안다.
export const rememberSize = (documentId, megabytes) => uploadedSizes.set(documentId, megabytes)
