import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getHintCount, openHint } from '../api/hintMock'

const HINT_COUNT_KEY = ['hintCount']

export function useHintCount(enabled) {
  return useQuery({ queryKey: HINT_COUNT_KEY, queryFn: getHintCount, enabled }).data
}

export function useOpenHint() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: openHint,
    onSuccess: ({ freeHintsRemaining, purchasedHintsRemaining }) =>
      queryClient.setQueryData(HINT_COUNT_KEY, { freeHintsRemaining, purchasedHintsRemaining }),
  })
}
