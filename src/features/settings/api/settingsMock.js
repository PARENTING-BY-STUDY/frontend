// backend에 아직 없는 설정 API를 임시 데이터로 대신한다. 요청·응답 모양은 명세와 같다.
import { ApiError } from '../../../api/apiError'

const RESET_KEY = 'pbs-mock-reset'
const DAY = 24 * 60 * 60 * 1000
const KST = 9 * 60 * 60 * 1000

// 다음 금요일 0시(한국시간)
function nextFriday(now) {
  const today = Math.floor((now + KST) / DAY)
  const weekday = new Date(today * DAY).getUTCDay()
  return (today + ((5 - weekday + 7) % 7 || 7)) * DAY - KST
}

// TODO(AUTH-API-009): GET /v1/members/me. linkedProviders는 명세에 없는 필드라 추가가 필요하다.
export async function getMember() {
  return {
    email: 'dad@example.com',
    nickname: '루미아빠',
    plan: 'FREE',
    subscriptionEndsAt: null,
    linkedProviders: ['카카오', '네이버', 'Google'],
  }
}

// TODO(SCH-API-005): PUT /v1/games/{gameId}/settings/subtopic-advance
export async function setSubtopicAdvance({ mode }) {
  return { mode }
}

// TODO(CHR-API-001): 이번 주에 이미 초기화했는지 미리 알 수 있는 조회 필드(nextAvailableAt)가 필요하다.
export async function getResetStatus() {
  const nextAvailableAt = localStorage.getItem(RESET_KEY)
  return { nextAvailableAt: Date.parse(nextAvailableAt) > Date.now() ? nextAvailableAt : null }
}

// TODO(CHR-API-001): POST /v1/games/{gameId}/resets, 본문 { confirmed: true }, 헤더 Idempotency-Key
// 임시 함수라 서버의 딸은 지워지지 않는다.
export async function resetDaughter() {
  if ((await getResetStatus()).nextAvailableAt) {
    throw new ApiError({
      statusCode: 409,
      businessCode: 'RESET_ALREADY_USED',
      message: '이번 주 초기화 기회를 이미 사용했습니다.',
    })
  }
  const now = Date.now()
  const nextAvailableAt = new Date(nextFriday(now)).toISOString()
  localStorage.setItem(RESET_KEY, nextAvailableAt)
  return { resetAt: new Date(now).toISOString(), nextAvailableAt }
}
