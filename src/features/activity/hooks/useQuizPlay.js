import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { gameKeys } from '../../../hooks/useGame'
import { resultPath, resultStateOf } from '../activityResult'
import { getActivitySlot, submitAnswer } from '../api/activityApi'
import { clearSlotMemory, readSlotMemory, writeSlotMemory } from '../slotMemory'
import { nextDeadlineOf, progressOf } from './useQuizSlot'

// 같은 키로 처리 중이면 409가 온다. 잠시 뒤 같은 키로 다시 보내면 저장된 결과를 받는다.
const canResend = (error) => error.retryable || error.businessCode === 'IDEMPOTENCY_KEY_REUSED'

// 문항 하나를 답하고 다음 문항이나 결과로 넘어가는 흐름. O/X, 4지선다, 주관식이 함께 쓴다.
export function useQuizPlay({ gameId, slotId, type, initial }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [progress, setProgress] = useState(initial)
  const [memory, setMemory] = useState(() => readSlotMemory(slotId))
  // { correct, stressDelta, timedOut, ungradable, next } 답을 처리한 뒤의 표시
  const [feedback, setFeedback] = useState(null)
  const lastResult = useRef(null)

  const remember = (changes) => {
    const next = { ...memory, ...changes }
    setMemory(next)
    writeSlotMemory(slotId, next)
  }

  const markCurrent = (correct) => {
    const marks = [...memory.marks]
    marks[progress.index] = correct
    remember({ marks })
  }

  const finish = async (loaded) => {
    const result = loaded ?? (await lastResult.current)
    const marks = Array.from({ length: progress.index + 1 }, (_, i) => memory.marks[i])
    const known = marks.every((mark) => typeof mark === 'boolean')
    clearSlotMemory(slotId)
    navigate(resultPath(slotId), {
      replace: true,
      state: {
        activityType: type,
        ...(known && { marks }),
        ...(feedback?.ungradable && { ungradable: true }),
        ...resultStateOf(result),
      },
    })
  }

  const refreshGame = () => queryClient.invalidateQueries({ queryKey: gameKeys.game })

  // 서버의 진행 상태를 다시 읽어 맞춘다. 시간이 끝난 문항도 이 조회에서 확정된다.
  const sync = useMutation({
    mutationFn: () => getActivitySlot({ gameId, slotId }),
    onSuccess: (detail, { timedOut }) => {
      const next = progressOf(detail)
      const moved = next.question?.questionId !== progress.question.questionId
      answer.reset()
      if (!moved) {
        setProgress(next)
        return
      }
      refreshGame()
      if (timedOut) {
        markCurrent(false)
        setFeedback({ correct: false, timedOut: true, next })
      } else if (next.question) {
        setProgress(next)
      } else {
        finish(next.result)
      }
    },
  })

  const answer = useMutation({
    mutationFn: ({ questionId, body, key }) =>
      submitAnswer({ gameId, attemptId: progress.attemptId, questionId, body, key }),
    onSuccess: (response) => {
      const ungradable = response.gradingStatus === 'UNGRADABLE'
      if (!ungradable) markCurrent(response.correct)
      setFeedback({
        ...response,
        ungradable,
        next: {
          ...progress,
          question: response.nextQuestion,
          index: progress.index + 1,
          deadline: nextDeadlineOf(response.nextQuestion),
          result: null,
        },
      })
      if (!response.nextQuestion) {
        // 성장 수치는 답안 응답에 없어 완료된 칸의 결과에서 받는다. 못 받으면 결과 화면이 다시 조회한다.
        lastResult.current = getActivitySlot({ gameId, slotId })
          .then(({ result }) => result)
          .catch(() => null)
      }
      refreshGame()
    },
    onError: (error) => {
      if (!canResend(error)) sync.mutate({ timedOut: false })
    },
  })

  const locked = feedback !== null || !answer.isIdle || sync.isPending || sync.isError

  return {
    question: progress.question,
    index: progress.index,
    deadline: progress.deadline,
    retryContext: progress.retryContext,
    marks: memory.marks,
    hintUsed: memory.hintUsed,
    feedback,
    locked,
    answered: answer.variables?.body, // 지금 보낸 답
    submitting: answer.isPending,
    failed: sync.isError || (answer.isError && canResend(answer.error)),
    submit: (body, key = crypto.randomUUID()) => {
      if (locked) return
      answer.mutate({ questionId: progress.question.questionId, body, key })
    },
    retry: () => {
      if (sync.isError) sync.mutate(sync.variables)
      else answer.mutate(answer.variables)
    },
    expire: () => {
      if (!locked) sync.mutate({ timedOut: true })
    },
    recordHint: () => remember({ hintUsed: true }),
    goNext: () => {
      if (!feedback) return
      if (!feedback.next.question) {
        finish(feedback.next.result)
        return
      }
      setProgress(feedback.next)
      setFeedback(null)
      answer.reset()
    },
  }
}
