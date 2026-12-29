import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { gameKeys, useGame } from '../../../hooks/useGame'
import { getBracket, getEvents, retryContent, selectEvent, skipFestival } from '../api/festivalApi'
import { withForfeitBracket, withForfeitEvents } from '../api/forfeitMock'

const POLL_MS = 1500
const WAITING = new Set(['PENDING', 'PROCESSING'])

const festivalKeys = {
  all: ['festival'],
  events: ({ gameId, year }) => ['festival', gameId, year, 'events'],
  bracket: ({ gameId, year }) => ['festival', gameId, year, 'bracket'],
}

// 올해 수확제의 종목 상태와 대진. watching이면 문제가 준비될 때까지 다시 조회한다.
export function useFestival({ withBracket = false, watching = false } = {}) {
  const queryClient = useQueryClient()
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()
  const festival = { gameId, year: game?.year }

  const events = useQuery({
    queryKey: festivalKeys.events(festival),
    queryFn: async () => withForfeitEvents(festival, await getEvents(festival)),
    enabled: Boolean(game),
    refetchInterval: ({ state }) =>
      watching && WAITING.has(state.data?.contentState) ? POLL_MS : false,
  })
  const hasBracket = Boolean(events.data?.selectedEvent)
  const bracket = useQuery({
    queryKey: festivalKeys.bracket(festival),
    queryFn: async () =>
      withForfeitBracket(festival, await getBracket(festival), game.daughter.name),
    enabled: withBracket && hasBracket,
  })

  return {
    festival,
    game,
    noGame,
    events: events.data,
    bracket: bracket.data,
    isLoading: isLoading || events.isLoading || bracket.isLoading,
    // 이미 받은 내용이 있으면 뒤에서 실패한 재조회는 화면을 막지 않는다.
    error:
      (game ? null : error) ??
      (events.data ? null : events.error) ??
      (bracket.data ? null : bracket.error),
    refetch: () => {
      if (!game) return refetch()
      return events.data ? bracket.refetch() : events.refetch()
    },
    refetchEvents: events.refetch,
    setContentState: (contentState) =>
      queryClient.setQueryData(festivalKeys.events(festival), (data) => ({ ...data, contentState })),
  }
}

// 요청 하나에 키 하나. 실패한 뒤 retry는 같은 키로 다시 보낸다.
function useKeyedMutation(mutationFn, options) {
  const mutation = useMutation({ mutationFn: ({ body, key }) => mutationFn(body, key), ...options })
  return {
    ...mutation,
    send: (body, callbacks) => mutation.mutate({ body, key: crypto.randomUUID() }, callbacks),
    retry: (callbacks) => mutation.mutate(mutation.variables, callbacks),
  }
}

export function useSelectEvent(festival) {
  const queryClient = useQueryClient()
  return useKeyedMutation((eventType, key) => selectEvent(festival, { eventType }, key), {
    onSuccess: () => queryClient.removeQueries({ queryKey: festivalKeys.all }),
  })
}

export function useSkipFestival(festival) {
  const queryClient = useQueryClient()
  return useKeyedMutation((_, key) => skipFestival(festival, key), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: gameKeys.game }),
  })
}

export function useRetryContent(festival) {
  return useKeyedMutation((_, key) => retryContent(festival, key))
}

// 문항 답 보내기. 토너먼트가 끝나면 월과 스탯이 바뀌므로 게임을 다시 불러온다.
export function useSubmitAnswer(mutationFn) {
  const queryClient = useQueryClient()
  return useKeyedMutation(mutationFn, {
    onSuccess: ({ result }) => {
      if (result) queryClient.invalidateQueries({ queryKey: gameKeys.game })
    },
  })
}

// 경기 화면을 떠날 때 지난 대진이 잠깐 보이지 않도록 비운다.
export function useClearFestival() {
  const queryClient = useQueryClient()
  return () => queryClient.removeQueries({ queryKey: festivalKeys.all })
}

export function useReloadGame() {
  const queryClient = useQueryClient()
  return () => queryClient.refetchQueries({ queryKey: gameKeys.game })
}
