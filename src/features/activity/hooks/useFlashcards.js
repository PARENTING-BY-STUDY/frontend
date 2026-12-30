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

// 이미 마친 칸이면 저장된 결과를, 아니면 null을 돌려준다. (ACT-API-011)
async function readFinished({ gameId, slotId }) {
  const { status, result } = await getActivitySlot({ gameId, slotId })
  if (status !== 'COMPLETED') return null
  // finished가 있으면 화면은 카드를 그리지 않고 결과 화면으로 넘어간다.
  return { cards: [], finished: { activityType: TYPE, ...resultStateOf(result) } }
}

// 카드 3장을 연다. 이미 마친 칸이면 카드 대신 저장된 결과를 돌려준다.
async function openCards({ gameId, slotId, slots }) {
  // 카드 조회(ACT-API-014)는 마친 칸에도 카드를 200으로 돌려주므로 응답만으로는 마쳤는지 알 수 없다.
  // 그래서 이번 달 일정(CHR-API-003)에 적힌 칸의 상태를 먼저 본다.
  const planned = slots?.find((slot) => slot.slotId === slotId)
  // 마친 칸이거나 이번 달 일정에 없는 칸(지난달 칸 등)만 저장된 결과를 확인한다.
  // 진행 중인 플래시카드 칸에는 풀 문항이 없어 ACT-API-011이 500을 돌려주므로 미리 조회하지 않는다.
  if (!planned || planned.status === 'COMPLETED') {
    const finished = await readFinished({ gameId, slotId })
    if (finished) return finished
  }

  try {
    return await getFlashcards({ gameId, slotId })
  } catch (error) {
    if (error.businessCode !== 'SLOT_STATE_INVALID') throw error
    // 일정을 불러온 뒤에 칸을 마쳤을 수 있어 한 번 더 확인한다.
    const finished = await readFinished({ gameId, slotId })
    if (!finished) throw error
    return finished
  }
}

// 플래시카드 칸의 카드 묶음. game은 useGame으로 불러온 딸 정보다.
export function useFlashcards({ gameId, game, slotId }) {
  return useQuery({
    // 카드를 제출하면 일정의 칸 상태가 바뀐다. 그때 카드를 다시 불러오지 않도록 상태는 key에 넣지 않는다.
    queryKey: ['flashcards', gameId, slotId],
    queryFn: () => openCards({ gameId, slotId, slots: game.schedule?.slots }),
    // 칸 상태를 알아야 하므로 딸 정보를 받은 뒤에 연다.
    enabled: Boolean(game) && slotId !== null,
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
