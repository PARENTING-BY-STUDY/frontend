import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getActivitySlot, startQuiz } from '../api/activityApi'

// O/X 문항당 제한 시간(초). 이어 풀 때와 다음 문항 응답에는 이 값이 오지 않는다.
export const OX_LIMIT_SEC = 8

const deadlineAfter = (seconds) => (seconds == null ? null : Date.now() + seconds * 1000)

// 다음 문항은 서버가 답을 처리할 때 열리므로 응답을 받은 때부터 시간을 잰다.
export const nextDeadlineOf = (question) =>
  question?.type === 'TRUE_FALSE' ? deadlineAfter(OX_LIMIT_SEC) : null

// ACT-API-011 응답을 화면이 쓰는 진행 상태로 바꾼다.
export const progressOf = (detail) => ({
  attemptId: detail.attemptId,
  completed: detail.status === 'COMPLETED',
  question: detail.question,
  index: detail.answeredCount,
  deadline: deadlineAfter(detail.remainingTimeSec),
  retryContext: detail.retryContext,
  result: detail.result,
})

// 진행 중인 칸이면 이어 풀고, 시작 전이면 시작한다.
async function openQuiz({ gameId, slotId, key }) {
  const detail = await getActivitySlot({ gameId, slotId })
  if (detail.status !== 'NOT_STARTED') return progressOf(detail)
  try {
    const started = await startQuiz({ gameId, slotId, key })
    return {
      attemptId: started.attemptId,
      completed: false,
      question: started.question,
      index: 0,
      deadline: deadlineAfter(started.timeLimitSec),
      retryContext: null,
      result: null,
    }
  } catch (error) {
    if (error.businessCode !== 'SLOT_STATE_INVALID') throw error
    // 다른 창에서 먼저 시작했으면 그 진행을 이어받는다.
    const current = await getActivitySlot({ gameId, slotId })
    if (current.status === 'NOT_STARTED') throw error
    return progressOf(current)
  }
}

export function useQuizSlot({ gameId, slotId }) {
  const [key] = useState(() => crypto.randomUUID())
  return useQuery({
    queryKey: ['quizSlot', gameId, slotId],
    queryFn: () => openQuiz({ gameId, slotId, key }),
    enabled: gameId !== null && slotId !== null,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnReconnect: false,
  })
}
