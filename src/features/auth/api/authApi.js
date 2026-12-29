import { client } from '../../../api/client'

// AUTH-API-003
export async function login({ email, password }) {
  const { data } = await client.post('/v1/auth/login', { email, password })
  return data
}

// AUTH-API-005
export async function logout() {
  await client.post('/v1/auth/logout')
}
