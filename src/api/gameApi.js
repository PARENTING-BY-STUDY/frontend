import { client } from './client'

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
