const SCAN_SAY = '아빠, 이 파일은 글자가 안 읽혀… 글자가 들어 있는 PDF로 줄래?'
const TYPE_SAY = '아빠, 나 이건 못 읽어… PDF 파일로 줄래?'
const LIMIT_SAY = '아빠, 이건 너무 두꺼워… 조금 나눠서 줄래?'

// 파일 고르기 창에서 보여 줄 형식. 지금은 PDF만 올릴 수 있다. (DOC-API-012)
// 백엔드가 TXT·Word·한글·Markdown을 지원하게 되면(고도화) 여기와 아래 isPdf를 함께 바꾼다.
export const ACCEPT = '.pdf'

// 파일을 끌어다 놓으면 ACCEPT가 적용되지 않으므로 이름 끝이 .pdf인지 직접 확인한다. (.PDF도 허용)
// 이름만 PDF로 바꾼 파일은 여기서 알 수 없어 서버가 내용을 보고 거절한다.
export const isPdf = (file) => file.name.toLowerCase().endsWith('.pdf')

// 파일당 한도(DOC-API-012). 목록 API에는 보관 개수 한도만 있어 그 값으로 회원 종류를 구분한다.
export const fileLimitOf = (maxCount) =>
  maxCount > 1 ? { pages: 500, megabytes: 50 } : { pages: 50, megabytes: 10 }

// 서버가 거절한 파일의 { reason, icon, limited, say }
export function uploadProblem(error, megabytes, limit) {
  switch (error.businessCode) {
    case 'FILE_TYPE_UNSUPPORTED':
      // 형식이 다른 파일. 글자를 못 읽는 PDF와 원인이 다르므로 다른 말로 안내한다.
      return { reason: 'PDF만 올릴 수 있음', icon: 'IC-76', say: TYPE_SAY }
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
