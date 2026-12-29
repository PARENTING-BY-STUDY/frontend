import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { gameKeys } from '../../../hooks/useGame'
import { createDaughter } from '../api/daughterApi'

export function useCreateDaughter() {
  const queryClient = useQueryClient()
  const sent = useRef(null)
  return useMutation({
    mutationFn: (form) => {
      // 같은 내용을 다시 보낼 때만 같은 키를 쓴다.
      const body = JSON.stringify(form)
      if (sent.current?.body !== body) {
        sent.current = { body, idempotencyKey: crypto.randomUUID() }
      }
      return createDaughter({ idempotencyKey: sent.current.idempotencyKey, form })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gameKeys.entry })
      queryClient.invalidateQueries({ queryKey: gameKeys.game })
      queryClient.invalidateQueries({ queryKey: gameKeys.documents })
    },
  })
}
