import { client } from '../../../api/client'

// DOC-API-014: 대기 중인 자료의 학습 시작
export async function resumeSubtopic({ gameId, subtopicId, requestKey }) {
  const { data } = await client.post(
    `/v1/games/${gameId}/subtopics/${subtopicId}/entries`,
    { resume: true },
    { headers: { 'Idempotency-Key': requestKey } },
  )
  return data
}
