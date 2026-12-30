import { useMutation, useQueryClient } from '@tanstack/react-query'
import { gameKeys } from '../../../hooks/useGame'
import { injectStats, jumpTime, runFestival, runJudgment } from '../api/debugApi'

const ACTIONS = {
  jumpTime,
  injectStats,
  runJudgment,
  runFestival,
  // 10월이 아닌 달에서 수확제를 눌렀을 때 10월로 먼저 이동한 뒤 바로 종목을 시작한다.
  startFestivalAuto: async ({ gameId, year, currentMonth, eventKind, jumpKey, key }) => {
    if (currentMonth !== 10) {
      await jumpTime({ gameId, body: { year, month: 10 }, key: jumpKey })
    }
    return runFestival({ gameId, body: { eventKind }, key })
  },
}

// variables: { action, gameId, body, key, ... }. 다시 시도할 때는 같은 variables를 쓴다.
export function useDebugAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ action, ...request }) => ACTIONS[action](request),
    // 새 값을 받은 뒤 화면을 옮기거나 갱신하도록 진입·게임 조회를 모두 다시 불러온다.
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: gameKeys.entry }),
        queryClient.invalidateQueries({ queryKey: gameKeys.game }),
      ])
    },
  })
}
