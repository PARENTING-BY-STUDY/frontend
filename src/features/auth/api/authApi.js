import { client } from '../../../api/client'

// AUTH-API-001: 토큰은 주지 않는다. { memberId, nickname, plan }
export async function signup(form) {
  const { data } = await client.post('/v1/auth/signup', form)
  return data
}

// AUTH-API-003
export async function login({ email, password }) {
  const { data } = await client.post('/v1/auth/login', { email, password })
  return data
}

// AUTH-API-005
export async function logout() {
  await client.post('/v1/auth/logout')
}
