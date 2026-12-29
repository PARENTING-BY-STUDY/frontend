import { useMutation, useQueryClient } from '@tanstack/react-query'
import { gameKeys } from '../../../hooks/useGame'
import { advanceRunawayMonth, returnFromRunaway } from '../api/runawayApi'

// 다시 시도할 때는 mutate(variables)로 같은 요청 키를 쓴다.
export function useAdvanceRunawayMonth() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: advanceRunawayMonth,
    onSuccess: ({ year, month }, { gameId }) => {
      queryClient.setQueryData([...gameKeys.game, gameId], (game) =>
        game ? { ...game, year, month } : game,
      )
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: gameKeys.game })
    },
  })
}

export function useReturnFromRunaway() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: returnFromRunaway,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: gameKeys.game })
    },
  })
}
