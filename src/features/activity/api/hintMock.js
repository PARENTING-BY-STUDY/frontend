// backend에 힌트 API가 없어 임시 데이터로 대신한다. 요청·응답 모양은 DOC-API-016과 같다.
import { ApiError } from '../../../api/apiError'

const STORAGE_KEY = 'pbs-hint-mock'
const FREE_HINTS = 2

const readOpened = () => JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]')

// TODO(DOC-API-016): 힌트를 쓰기 전에 남은 횟수(freeHintsRemaining)를 알려 주는 조회가 필요하다.
export async function getHintCount() {
  return {
    freeHintsRemaining: FREE_HINTS - readOpened().length,
    purchasedHintsRemaining: 0,
  }
}

// TODO(DOC-API-016): 명세의 excerpt에는 정리 노트 칸 이름(title)이 없다.
// 원문 위치는 지어내지 않으므로 sources를 비워 둔다.
export async function openHint({ questionId }) {
  const opened = readOpened()
  if (!opened.includes(questionId)) {
    if (opened.length >= FREE_HINTS) {
      throw new ApiError({
        statusCode: 409,
        businessCode: 'HINT_NOT_AVAILABLE',
        message: '사용할 수 있는 힌트가 없습니다.',
      })
    }
    opened.push(questionId)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(opened))
  }
  return {
    questionId,
    title: '족',
    excerpt:
      '주기율표의 세로줄. 1족부터 18족까지 있어. 같은 족은 원자가 전자 수가 같아서 화학적 성질이 비슷해.',
    sources: [],
    freeHintsRemaining: FREE_HINTS - opened.length,
    purchasedHintsRemaining: 0,
    perfectBonusEligible: false,
  }
}
