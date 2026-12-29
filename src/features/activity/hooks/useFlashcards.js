import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { gameKeys } from '../../../hooks/useGame'
import { resultPath, resultStateOf } from '../activityResult'
import { getActivitySlot, getFlashcards, submitFlashcards } from '../api/activityApi'
import { clearSlotMemory, readSlotMemory, writeSlotMemory } from '../slotMemory'
import { pace } from '../../../store/paceStore'

const NEXT_MS = 500
const TYPE = 'FLASHCARD'

// 이미 마친 칸이면 카드 대신 저장된 결과를 돌려준다.
async function openCards({ gameId, slotId }) {
  try {
    return await getFlashcards({ gameId, slotId })
  } catch (error) {
    if (error.businessCode !== 'SLOT_STATE_INVALID') throw error
    const { status, result } = await getActivitySlot({ gameId, slotId })
    if (status !== 'COMPLETED') throw error
    return { cards: [], finished: { activityType: TYPE, ...resultStateOf(result) } }
  }
}

export function useFlashcards({ gameId, slotId }) {
  return useQuery({
    queryKey: ['flashcards', gameId, slotId],
    queryFn: () => openCards({ gameId, slotId }),
    enabled: gameId !== null && slotId !== null,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnReconnect: false,
  })
}

// 카드마다 PASS(통과)·SAVE(보관)를 고르고, 마지막 카드 뒤에 한 번에 제출한다.
export function useFlashcardPlay({ gameId, slotId, cards }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // 다 고르고 제출하지 못한 채 새로고침했으면 마지막 카드부터 다시 고른다.
  const [decisions, setDecisions] = useState(() =>
    readSlotMemory(slotId).marks.slice(0, cards.length - 1),
  )
  const [index, setIndex] = useState(decisions.length)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const leave = (state) => {
    clearSlotMemory(slotId)
    navigate(resultPath(slotId), { replace: true, state })
  }

  const submission = useMutation({
    mutationFn: (request) => submitFlashcards({ gameId, slotId, ...request }),
    onSuccess: ({ knowledgeDelta, stressDelta, keptCount }) => {
      queryClient.invalidateQueries({ queryKey: gameKeys.game })
      const deltas = { knowledge: knowledgeDelta, stress: stressDelta }
      timer.current = setTimeout(() => leave({ activityType: TYPE, deltas, keptCount }), pace(NEXT_MS))
    },
    onError: (error) => {
      // 앞선 제출이 이미 반영됐으면 결과 화면이 저장된 결과를 보여 준다.
      if (error.businessCode === 'SLOT_STATE_INVALID') leave(null)
    },
  })

  const decide = (decision) => {
    if (decisions.length > index) return
    const next = [...decisions, decision]
    setDecisions(next)
    writeSlotMemory(slotId, { marks: next })
    if (next.length < cards.length) {
      timer.current = setTimeout(() => setIndex(next.length), pace(NEXT_MS))
      return
    }
    submission.mutate({
      cards: cards.map(({ cardId }, i) => ({ cardId, decision: next[i] })),
      key: crypto.randomUUID(),
    })
  }

  return {
    index,
    decisions,
    decide,
    failed: submission.isError,
    retry: () => submission.mutate(submission.variables),
  }
}
