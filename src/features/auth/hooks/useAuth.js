import { useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../../../store/authStore'
import { login, logout, signup } from '../api/authApi'

// 다른 계정의 데이터가 남지 않도록 새 세션을 시작할 때 조회 결과를 비운다.
function useStartSession() {
  const queryClient = useQueryClient()
  return ({ accessToken }, { email }) => {
    queryClient.clear()
    useAuthStore.getState().startSession(accessToken, email)
  }
}

export function useLogin() {
  const startSession = useStartSession()
  return useMutation({ mutationFn: login, onSuccess: startSession })
}

// 가입 응답에는 토큰이 없어, 가입한 정보로 이어서 로그인한다.
export function useSignup() {
  const startSession = useStartSession()
  const joinedEmail = useRef(null)
  return useMutation({
    mutationFn: async (form) => {
      // 가입은 끝났고 로그인만 실패했으면 다시 시도할 때 로그인만 한다.
      if (joinedEmail.current !== form.email) {
        await signup(form)
        joinedEmail.current = form.email
      }
      return login(form)
    },
    onSuccess: startSession,
  })
}

// 서버 응답과 관계없이 이 기기에서는 로그아웃한다.
export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      useAuthStore.getState().endSession()
      queryClient.clear()
    },
  })
}
