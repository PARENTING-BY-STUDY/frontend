// backend에 간편 로그인이 없어 임시 데이터로 대신한다. 요청·응답 모양은 명세와 같다.
// 임시 토큰으로는 다른 API를 부를 수 없다.
import { ApiError } from '../../../api/apiError'

const joined = new Set()
const usedNicknames = new Set(['책벌레아빠', '루미아빠', '사과농장주', '밤샘공부왕'])
const FIRST = ['다정한', '부지런한', '졸린', '용감한', '느긋한', '꼼꼼한', '씩씩한', '수다쟁이']
const LAST = ['아빠곰', '책벌레', '사과농부', '올빼미', '등대지기', '정원사', '부엉이', '도토리']

const pick = (words) => words[Math.floor(Math.random() * words.length)]
const session = () => ({ accessToken: 'mock-access-token', expiresAt: null })

// TODO(AUTH-API-004): 제공자마다 처음 누르면 첫 가입, 그다음부터 기존 회원으로 응답한다.
export async function socialLogin(provider) {
  if (joined.has(provider)) return { newMember: false, ...session() }
  return { newMember: true, signupToken: provider }
}

// TODO(AUTH-API-014)
export async function completeSocialSignup({ signupToken, nickname }) {
  if (usedNicknames.has(nickname)) {
    throw new ApiError({
      statusCode: 409,
      businessCode: 'NICKNAME_ALREADY_EXISTS',
      message: '이미 사용 중인 닉네임입니다.',
    })
  }
  usedNicknames.add(nickname)
  joined.add(signupToken)
  return session()
}

// TODO(AUTH-API-002)
export async function suggestNicknames() {
  let nickname
  do nickname = `${pick(FIRST)} ${pick(LAST)}`
  while (usedNicknames.has(nickname))
  return { suggestions: [nickname] }
}
