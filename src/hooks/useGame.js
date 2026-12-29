import { useQuery } from '@tanstack/react-query'
import { getDocuments } from '../api/documentApi'
import { getEntry, getGame } from '../api/gameApi'

// 여러 화면이 함께 쓰는 조회. 값이 바뀌는 요청이 끝나면 해당 key를 invalidateQueries로 다시 부른다.
export const gameKeys = {
  entry: ['entry'],
  game: ['game'],
  documents: ['documents'],
}

export function useEntry() {
  return useQuery({ queryKey: gameKeys.entry, queryFn: getEntry })
}

// 지금 키우는 딸. gameId는 진입 조회에서 얻는다. 딸이 없으면 noGame이 true다.
export function useGame() {
  const entry = useEntry()
  const gameId = entry.data?.gameId ?? null
  const game = useQuery({
    queryKey: [...gameKeys.game, gameId],
    queryFn: () => getGame(gameId),
    enabled: gameId !== null,
  })
  return {
    gameId,
    game: game.data,
    noGame: entry.isSuccess && gameId === null,
    isLoading: entry.isLoading || game.isLoading,
    error: entry.error ?? game.error,
    refetch: () => (entry.error ? entry.refetch() : game.refetch()),
  }
}

export function useDocuments() {
  return useQuery({ queryKey: gameKeys.documents, queryFn: getDocuments })
}
