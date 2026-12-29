import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { gameKeys } from '../../../hooks/useGame'
import { getActivitySlot, saveSchedule } from '../api/scheduleApi'
import { advanceSubtopic } from '../api/scheduleMock'

function useGameMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gameKeys.game }),
  })
}

export const useSaveSchedule = () => useGameMutation(saveSchedule)
export const useAdvanceSubtopic = () => useGameMutation(advanceSubtopic)

export function useActivitySlot(gameId, slotId) {
  return useQuery({
    queryKey: ['activity-slot', gameId, slotId],
    queryFn: () => getActivitySlot(gameId, slotId),
    enabled: Boolean(gameId && slotId),
  })
}
