import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../../../store/authStore'
import { login, logout } from '../api/authApi'
import { completeSocialSignup, socialLogin, suggestNicknames } from '../api/socialMock'

// 다른 계정의 데이터가 남지 않도록 새 세션을 시작할 때 조회 결과를 비운다.
function useStartSession() {
  const queryClient = useQueryClient()
  return ({ accessToken }) => {
    queryClient.clear()
    useAuthStore.getState().startSession(accessToken)
  }
}

export function useLogin() {
  const startSession = useStartSession()
  return useMutation({ mutationFn: login, onSuccess: startSession })
}

export function useSocialLogin() {
  const startSession = useStartSession()
  return useMutation({
    mutationFn: socialLogin,
    onSuccess: (result) => {
      if (!result.newMember) startSession(result)
    },
  })
}

export function useCompleteSocialSignup() {
  const startSession = useStartSession()
  return useMutation({ mutationFn: completeSocialSignup, onSuccess: startSession })
}

export function useNicknameSuggestion() {
  return useMutation({ mutationFn: suggestNicknames })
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
