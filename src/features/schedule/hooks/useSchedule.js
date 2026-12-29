import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { gameKeys } from '../../../hooks/useGame'
import { getActivitySlot, saveSchedule } from '../api/scheduleApi'

export function useSaveSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: saveSchedule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gameKeys.game }),
  })
}

export function useActivitySlot(gameId, slotId) {
  return useQuery({
    queryKey: ['activity-slot', gameId, slotId],
    queryFn: () => getActivitySlot(gameId, slotId),
    enabled: Boolean(gameId && slotId),
  })
}
