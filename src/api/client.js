import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import { useDebugStore } from '../store/debugStore'
import { isDeveloper } from '../utils/developer'
import { ApiError, toApiError } from './apiError'

const SESSION_ENDED_CODES = new Set([
  'AUTHENTICATION_REQUIRED',
  'AUTH_TOKEN_INVALID',
  'AUTH_TOKEN_EXPIRED',
  'SESSION_REPLACED',
])

const SLOW_DELAY_MS = 900

export const client = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })

client.interceptors.request.use(async (config) => {
  const { accessToken } = useAuthStore.getState()
  config.sentToken = accessToken
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`)

  if (import.meta.env.DEV && isDeveloper() && !config.url?.startsWith('/v1/debug/')) {
    const { slowNetwork, errorMode } = useDebugStore.getState()
    if (slowNetwork) {
      await new Promise((resolve) => setTimeout(resolve, SLOW_DELAY_MS))
    }
    const method = (config.method ?? 'get').toLowerCase()
    if ((errorMode === 'screen' && method === 'get') || (errorMode === 'action' && method !== 'get')) {
      return Promise.reject(
        new ApiError({
          statusCode: 503,
          businessCode: 'DEBUG_SIMULATED_ERROR',
          message: '디버그 패널에서 시뮬레이션한 서버 오류입니다.',
        }),
      )
    }
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)
    if (error instanceof ApiError) return Promise.reject(error)

    const apiError = toApiError(error)
    const { accessToken, endSession } = useAuthStore.getState()
    // 다시 로그인한 뒤 늦게 도착한 옛 응답이 새 세션을 끊지 않도록, 보낼 때의 토큰과 비교한다.
    if (
      SESSION_ENDED_CODES.has(apiError.businessCode) &&
      error.config?.sentToken === accessToken
    ) {
      endSession(apiError.businessCode)
    }
    return Promise.reject(apiError)
  },
)
