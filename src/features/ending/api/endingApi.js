import { client } from '../../../api/client'

// END-API-002: 확정된 엔딩과 잠긴 엔딩(0~1건)
export async function getEnding(gameId) {
  const { data } = await client.get(`/v1/games/${gameId}/ending`)
  return data
}
