import { useMutation, useQueryClient } from '@tanstack/react-query'
import { gameKeys } from '../../../hooks/useGame'
import { injectStats, jumpTime, runFestival, runJudgment } from '../api/debugApi'

const ACTIONS = { jumpTime, injectStats, runJudgment, runFestival }

// variables: { action, gameId, body, key }. 다시 시도할 때는 같은 variables를 쓴다.
export function useDebugAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ action, ...request }) => ACTIONS[action](request),
    // 새 값을 받은 뒤 화면을 옮기도록 조회가 끝날 때까지 기다린다.
    onSettled: () => queryClient.invalidateQueries({ queryKey: gameKeys.game }),
  })
}
