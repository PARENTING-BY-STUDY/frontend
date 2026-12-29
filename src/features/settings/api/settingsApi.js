import { client } from '../../../api/client'

// AUTH-API-005
export async function logout() {
  await client.post('/v1/auth/logout')
}
