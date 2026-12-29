import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { gameKeys } from '../../../hooks/useGame'
import { completeRest, sendMessage } from '../api/chatApi'
import { greetingOf, readHistory, saveHistory, topicOpeningOf } from '../api/chatMock'
import { pace } from '../../../store/paceStore'

const REST_CHAT_MAX = 3
const HISTORY_SHOWN = 6
const GREETING_MS = 350
const TYPING_MS = 500
// 첫마디가 장터 이야기라, 화제 카드를 고르기 전의 말은 마을 소식으로 보낸다.
const FIRST_TOPIC = 'VILLAGE_NEWS'

// 답을 못 받고 화면을 나갔던 말은 다시 보낼 수 있게 실패로 되돌린다.
const restore = (gameId) =>
  readHistory(gameId).map((message) => ({
    ...message,
    old: true,
    status: message.status === 'pending' ? 'failed' : message.status,
  }))

// message: { id, from: 'daughter' | 'father', text, sources, slotId, old }
// father는 status('pending' | 'sent' | 'failed' | 'rejected'), topicCard, reason을 더 가진다. id가 요청 키다.
export function useChat({ gameId, slotId, emotion }) {
  const queryClient = useQueryClient()
  const [messages, setMessages] = useState(() => restore(gameId))
  const [firstShown] = useState(() => Math.max(0, messages.length - HISTORY_SHOWN))
  const [queue, setQueue] = useState([]) // 딸이 차례로 할 말
  const [topicCard, setTopicCard] = useState(FIRST_TOPIC)
  const [limitReached, setLimitReached] = useState(false)
  // 휴식 중에 새로고침했으면 첫마디를 되풀이하지 않는다.
  const [greeting] = useState(() =>
    slotId && messages.some((message) => message.slotId === slotId) ? null : greetingOf(emotion),
  )

  useEffect(() => saveHistory(gameId, messages), [gameId, messages])

  useEffect(() => {
    if (!greeting) return undefined
    const timer = setTimeout(() => setQueue((lines) => [greeting, ...lines]), pace(GREETING_MS))
    return () => clearTimeout(timer)
  }, [greeting])

  useEffect(() => {
    if (queue.length === 0) return undefined
    const timer = setTimeout(() => {
      setMessages((list) => [
        ...list,
        { id: crypto.randomUUID(), from: 'daughter', text: queue[0], slotId },
      ])
      setQueue((lines) => lines.slice(1))
    }, pace(TYPING_MS))
    return () => clearTimeout(timer)
  }, [queue, slotId])

  const update = (id, changes) =>
    setMessages((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)))

  const request = useMutation({
    mutationFn: ({ id, text, topicCard: topic }) =>
      sendMessage({ gameId, topicCard: topic, message: text, slotId, key: id }),
    onMutate: ({ id }) => update(id, { status: 'pending' }),
    onSuccess: ({ answer, sources }, { id }) => {
      update(id, { status: 'sent' })
      setMessages((list) => [
        ...list,
        { id: crypto.randomUUID(), from: 'daughter', text: answer, sources, slotId },
      ])
      // 휴식 칸의 첫 대화는 그 칸을 시작시킨다.
      if (slotId) queryClient.invalidateQueries({ queryKey: gameKeys.game })
    },
    onError: (error, { id }) => {
      if (error.retryable || error.businessCode === 'IDEMPOTENCY_KEY_REUSED') {
        update(id, { status: 'failed' })
        return
      }
      update(id, { status: 'rejected', reason: error.message })
      if (error.businessCode === 'CHAT_LIMIT_REACHED') setLimitReached(true)
    },
  })

  const used = messages.filter(
    ({ slotId: slot, status }) => slot === slotId && (status === 'sent' || status === 'pending'),
  ).length
  const remaining = slotId ? Math.max(0, REST_CHAT_MAX - used) : null
  const closed = limitReached || remaining === 0

  return {
    messages: messages.slice(firstShown),
    typing: queue.length > 0 || request.isPending,
    sending: request.isPending,
    remaining: limitReached && slotId ? 0 : remaining,
    closed,
    topicCard,
    pickTopic: (topic) => {
      setTopicCard(topic)
      setQueue((lines) => [...lines, topicOpeningOf(topic, emotion)])
    },
    send: (text) => {
      const message = {
        id: crypto.randomUUID(),
        from: 'father',
        text,
        topicCard,
        slotId,
        status: 'pending',
      }
      setMessages((list) => [...list, message])
      request.mutate(message)
    },
    canResend: (message) =>
      message.status === 'failed' && message.slotId === slotId && !closed && !request.isPending,
    resend: (message) => request.mutate(message),
  }
}

// 대화 끝. 휴식 칸이면 휴식을 마치고 결과로, 아니면 메인으로 간다.
export function useEndChat({ gameId, slotId }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const key = useRef(null)
  const toResult = (state) =>
    navigate(`/activity/result?slot=${slotId}`, { replace: true, state })

  const completion = useMutation({
    mutationFn: (requestKey) => completeRest({ gameId, slotId, key: requestKey }),
    onSuccess: ({ affectionDelta, stressDelta }) => {
      queryClient.invalidateQueries({ queryKey: gameKeys.game })
      toResult({
        activityType: 'REST',
        deltas: { affection: affectionDelta, stress: stressDelta },
      })
    },
    onError: (error) => {
      // 이미 마친 휴식이면 결과 화면이 저장된 결과를 보여 준다.
      if (error.businessCode === 'SLOT_STATE_INVALID') toResult(null)
    },
  })

  return {
    failed: completion.isError,
    end: () => {
      if (!slotId) {
        navigate('/main')
        return
      }
      if (completion.isPending) return
      key.current ??= crypto.randomUUID()
      completion.mutate(key.current)
    },
  }
}
