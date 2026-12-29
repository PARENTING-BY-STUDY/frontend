import { useAuthStore } from '../store/authStore'

// 개발 환경에서 디버그 버튼을 보여 줄 계정. 실제 권한은 서버가 확인한다.
const EMAILS = import.meta.env.DEV
  ? (import.meta.env.VITE_DEV_ADMIN_EMAILS ?? '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  : []

const isDeveloperSession = ({ accessToken, email }) =>
  Boolean(accessToken) && EMAILS.includes(email?.toLowerCase())

export const isDeveloper = () => isDeveloperSession(useAuthStore.getState())
export const useIsDeveloper = () => useAuthStore(isDeveloperSession)
