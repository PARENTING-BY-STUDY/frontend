import { client } from '../../../api/client'

// CHR-API-002: 딸 생성. form은 { name, birthMonth, birthDay }
export async function createDaughter({ idempotencyKey, form }) {
  const { data } = await client.post('/v1/games', form, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return data
}
