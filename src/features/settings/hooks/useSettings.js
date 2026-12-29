import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { gameKeys } from '../../../hooks/useGame'
import { useAuthStore } from '../../../store/authStore'
import { logout } from '../api/settingsApi'
import { getMember, getResetStatus, resetDaughter, setSubtopicAdvance } from '../api/settingsMock'

const settingsKeys = { member: ['member'], reset: ['daughter-reset'] }

export function useMember() {
  return useQuery({ queryKey: settingsKeys.member, queryFn: getMember })
}

export function useResetStatus() {
  return useQuery({ queryKey: settingsKeys.reset, queryFn: getResetStatus })
}

export function useSetSubtopicAdvance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: setSubtopicAdvance,
    // TODO(SCH-API-005): 자동으로 바꾸면 소주제가 바로 넘어갈 수 있다. 연결할 때 game을 invalidate 한다.
    onSuccess: ({ mode }, { gameId }) => {
      queryClient.setQueryData([...gameKeys.game, gameId], (game) =>
        game ? { ...game, subtopicAdvanceMode: mode } : game,
      )
    },
  })
}

// 다시 시도할 때는 mutate(variables)로 같은 요청 키를 쓴다.
export function useResetDaughter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resetDaughter,
    onSettled: () => queryClient.invalidateQueries({ queryKey: settingsKeys.reset }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gameKeys.entry })
      queryClient.invalidateQueries({ queryKey: gameKeys.game })
    },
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
