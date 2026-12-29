import { client } from '../../../api/client'

const withKey = (key) => ({ headers: { 'Idempotency-Key': key } })

// REL-API-002: slotId는 휴식 칸에서 대화할 때만 보낸다.
export async function sendMessage({ gameId, topicCard, message, slotId, key }) {
  const { data } = await client.post(
    `/v1/games/${gameId}/chat/messages`,
    { topicCard, message, ...(slotId && { slotId }) },
    withKey(key),
  )
  return data
}

// ACT-API-009
export async function completeRest({ gameId, slotId, key }) {
  const { data } = await client.post(
    `/v1/games/${gameId}/activity-slots/${slotId}/rest-completions`,
    undefined,
    withKey(key),
  )
  return data
}
