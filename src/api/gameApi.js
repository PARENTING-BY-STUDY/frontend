import { client } from './client'

// DOC-API-014: 소주제 진입. 그 소주제의 노트 장이 있는지 확인하고 없으면 더한다.
export async function enterSubtopic({ gameId, subtopicId, requestKey, resume = false }) {
  const { data } = await client.post(
    `/v1/games/${gameId}/subtopics/${subtopicId}/entries`,
    resume ? { resume: true } : undefined,
    { headers: { 'Idempotency-Key': requestKey } },
  )
  return data
}

// AUTH-API-006: 로그인한 회원이 이어서 볼 화면과 딸(gameId)
export async function getEntry() {
  const { data } = await client.get('/v1/members/me/entry')
  return data
}

// CHR-API-003
export async function getGame(gameId) {
  const { data } = await client.get(`/v1/games/${gameId}`)
  return data
}
