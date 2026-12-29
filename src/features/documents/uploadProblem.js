const SCAN_SAY = '아빠, 이 파일은 글자가 안 읽혀… 글자가 들어 있는 PDF로 줄래?'
const LIMIT_SAY = '아빠, 이건 너무 두꺼워… 조금 나눠서 줄래?'

// 파일당 한도(DOC-API-012). 목록 API에는 보관 개수 한도만 있어 그 값으로 회원 종류를 구분한다.
export const fileLimitOf = (maxCount) =>
  maxCount > 1 ? { pages: 500, megabytes: 50 } : { pages: 50, megabytes: 10 }

// 서버가 거절한 파일의 { reason, icon, limited, say }
export function uploadProblem(error, megabytes, limit) {
  switch (error.businessCode) {
    case 'FILE_TYPE_UNSUPPORTED':
      return { reason: '올릴 수 없는 형식', icon: 'IC-76', say: SCAN_SAY }
    case 'PDF_TEXT_UNREADABLE':
      return { reason: '글자 없는 PDF', icon: 'IC-76', say: SCAN_SAY }
    case 'FILE_TOO_LARGE':
      return {
        reason: `${megabytes}MB · 한도 ${limit.megabytes}MB`,
        icon: 'IC-77',
        limited: true,
        say: LIMIT_SAY,
      }
    case 'PDF_PAGE_LIMIT_EXCEEDED':
      return { reason: `한도 ${limit.pages}쪽`, icon: 'IC-77', limited: true, say: LIMIT_SAY }
    default:
      return { reason: error.message, icon: 'IC-76' }
  }
}
