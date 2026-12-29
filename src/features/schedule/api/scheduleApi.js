import { client } from '../../../api/client'

// SCH-API-001: 한 달 세 칸을 한 번에 저장한다.
export async function saveSchedule({ gameId, year, month, slots, requestKey }) {
  const { data } = await client.put(
    `/v1/games/${gameId}/years/${year}/months/${month}/schedule`,
    { slots },
    { headers: { 'Idempotency-Key': requestKey } },
  )
  return data
}

// ACT-API-011
export async function getActivitySlot(gameId, slotId) {
  const { data } = await client.get(`/v1/games/${gameId}/activity-slots/${slotId}`)
  return data
}
