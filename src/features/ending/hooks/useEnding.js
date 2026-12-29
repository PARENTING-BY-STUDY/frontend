import { useQuery } from '@tanstack/react-query'
import { getGame } from '../../../api/gameApi'
import { gameKeys } from '../../../hooks/useGame'
import { getEnding } from '../api/endingApi'

export function useEnding(gameId) {
  return useQuery({
    queryKey: ['ending', gameId],
    queryFn: () => getEnding(gameId),
    enabled: gameId !== null,
  })
}

// 엔딩이 정해지면 진입 조회에서 딸이 빠지므로 gameId를 직접 받아 조회한다.
export function useEndedGame(gameId) {
  return useQuery({
    queryKey: [...gameKeys.game, gameId],
    queryFn: () => getGame(gameId),
    enabled: gameId !== null,
  })
}
