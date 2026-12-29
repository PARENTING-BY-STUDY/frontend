import { useMutation, useQueryClient } from '@tanstack/react-query'
import { gameKeys } from '../../../hooks/useGame'
import { resumeSubtopic } from '../api/subtopicApi'

export function useResumeSubtopic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resumeSubtopic,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gameKeys.game }),
  })
}
