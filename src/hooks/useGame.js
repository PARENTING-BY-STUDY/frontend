import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getDocuments } from '../api/documentApi'
import { enterSubtopic, getEntry, getGame } from '../api/gameApi'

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
// 엔딩이 정해지면 진입 조회에서 딸이 빠진다. 행동 화면은 keep으로 하던 딸을 이어서 조회한다.
export function useGame({ keep = false, savedGameId = null } = {}) {
  const entry = useEntry()
  const currentGameId = entry.data?.gameId ?? null
  const [keptGameId, setKeptGameId] = useState(savedGameId)
  if (keep && currentGameId !== null && currentGameId !== keptGameId) setKeptGameId(currentGameId)
  const gameId = currentGameId ?? (keep ? keptGameId : null)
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

// 자료 처리 완료와 첫 장 공개는 별도 단계다. 이미 진행 중인 과목은 진도를 유지한다.
export function useStartDocument() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async ({ gameId, documentId, subtopics, requestKey }) => {
      const gameQuery = {
        queryKey: [...gameKeys.game, gameId],
        queryFn: () => getGame(gameId),
        staleTime: 0,
      }
      const game = await client.fetchQuery(gameQuery)
      const hasProgress = (state) => state.subjects.some(
        (item) => item.documentId === documentId && item.progress?.currentSubtopicId,
      )
      const resume = game.waitingForSubtopic
      // 대기 중에는 선택한 자료가 서버의 재개 후보일 때만 대기를 해제한다.
      const candidate = game.resumeCandidates.find(
        (item) => item.documentId === documentId && item.status === 'READY' && item.subtopicId,
      )
      if (resume && !candidate) return game
      if (!resume && hasProgress(game)) return game

      const first = resume ? candidate : subtopics.toSorted((a, b) => a.position - b.position)[0]
      if (!first?.subtopicId) throw new Error('자료에서 첫 소주제를 찾을 수 없어요.')
      await enterSubtopic({ gameId, subtopicId: first.subtopicId, requestKey, resume })
      const updated = await client.fetchQuery(gameQuery)
      if (!hasProgress(updated)) {
        throw new Error('첫 장이 아직 열리지 않았어요. 다시 시도해 주세요.')
      }
      return updated
    },
    onSuccess: () => client.invalidateQueries({ queryKey: gameKeys.documents }),
  })
}

export function useDocuments() {
  return useQuery({ queryKey: gameKeys.documents, queryFn: getDocuments })
}
