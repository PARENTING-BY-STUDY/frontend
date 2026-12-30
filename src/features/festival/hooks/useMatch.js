import { useQuery } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { readBracket } from '../bracket'
import { rivalOf } from '../rivals'
import { forfeitMatch } from '../api/festivalApi'
import { clearProgress } from '../api/matchProgressMock'
import { useFestival, useSubmitAnswer } from './useFestival'
import { useLines } from './useLines'
import { useTimers } from './useTimers'

// 경기 주소의 ?match=ID로 경기 정보와 문항을 불러온다.
export function useMatch(eventType, getContent) {
  const [params] = useSearchParams()
  const matchId = params.get('match')
  const { festival, game, noGame, bracket, isLoading, error, refetch } = useFestival({
    withBracket: true,
  })
  const match = bracket?.matches.find((item) => item.matchId === matchId) ?? null
  const ids = { ...festival, matchId }

  // 조회가 문항 시간을 시작시키므로 스스로 다시 부르지 않는다.
  const content = useQuery({
    queryKey: ['festival', festival.gameId, festival.year, 'match', matchId, eventType],
    queryFn: () => getContent(ids),
    enabled: Boolean(match),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  return {
    ids,
    noGame,
    wrongMatch: Boolean(bracket) && !match,
    daughter: game?.daughter,
    emotion: game?.emotion,
    round: match?.round,
    rival: match ? rivalOf(readBracket(bracket, game.daughter.name).rivalNameIn(match)) : null,
    content: content.data,
    contentAt: content.dataUpdatedAt,
    reload: content.refetch,
    isLoading: isLoading || content.isLoading,
    error: error ?? content.error,
    refetch: () => (error ? refetch() : content.refetch()),
  }
}

const END_LINES = {
  champion: { mine: '우승! 내가 이겼어!', theirs: '칫, 운이 좋았을 뿐이야.' },
  win: { mine: '좋아, 다음 경기!', theirs: '칫, 운이 좋았을 뿐이야.' },
  lose: { mine: '…졌어. 인정할게.', theirs: '공부 좀 더 하고 와.' },
}

// 이미 끝났거나 지금 할 수 없는 경기라서 기권이 거절된 오류
const CLOSED_CODES = new Set(['MATCH_ALREADY_FINISHED', 'MATCH_NOT_PLAYABLE'])

// 네 종목이 함께 쓰는 경기 진행: 대사, 답 보내기, 기권, 승패
// onRejected: 서버가 답을 받지 않았을 때 까닭을 알려 주고 싶은 종목만 넣는다. (스피드벨)
export function useMatchPlay({ match, submit, opening, onRejected }) {
  const { ids } = match
  const { after, cancelAll } = useTimers()
  const { lines, say } = useLines(opening)
  const [ended, setEnded] = useState(false)
  const [outcome, setOutcome] = useState(null)
  const over = useRef(false)
  const request = useSubmitAnswer((body, key) => submit(ids, body, key))
  // 기권도 답과 같은 방식으로 보낸다. 성공하면 월과 보상이 바뀌어 게임을 다시 불러온다.
  const forfeitRequest = useSubmitAnswer((_, key) => forfeitMatch(ids, key))
  // 기권을 보내고 답을 기다리는 중인지, 그 사이에 문항 답이 거절됐는지 적어 둔다.
  const forfeiting = useRef(false)
  const rejectedMeanwhile = useRef(false)

  // 다시 보내도 받지 않을 답이면 서버의 지금 문항으로 맞춘다.
  const callbacks = (onSuccess) => ({
    onSuccess: (response) => {
      if (!over.current) onSuccess(response)
    },
    onError: (error) => {
      if (over.current || error.retryable) return
      // 기권이 먼저 처리되면 시간 초과로 보낸 답이 거절된다. 곧 패배로 끝나므로 다시 불러오지 않는다.
      if (forfeiting.current) {
        rejectedMeanwhile.current = true
        return
      }
      onRejected?.(error)
      match.reload()
    },
  })

  // 마지막 문항의 결과를 delay만큼 보여 준 뒤 승패를 알린다.
  const finish = ({ match: { winner }, result }, delay) => {
    const won = winner === 'DAUGHTER'
    over.current = true
    setEnded(true)
    cancelAll()
    after(() => {
      clearProgress(ids.matchId)
      setOutcome(won ? 'WIN' : 'LOSE')
      say(END_LINES[won ? (result ? 'champion' : 'win') : 'lose'])
    }, delay)
  }

  // 기권을 보낸다. 서버는 점수와 상관없이 패배로 끝내므로 진 경기와 똑같이 마무리한다.
  // onFinished: 그 사이 경기가 이미 끝나 기권할 수 없을 때 부른다.
  const forfeit = (onFinished) => {
    if (over.current || forfeiting.current) return
    forfeiting.current = true
    const callbacks = {
      onSuccess: (response) => {
        forfeiting.current = false
        if (!over.current) finish(response, 0)
      },
      onError: (error) => {
        forfeiting.current = false
        if (over.current) return
        if (CLOSED_CODES.has(error.businessCode)) {
          onFinished()
          return
        }
        // 기권은 실패했는데 답도 거절됐다면 서버의 지금 문항으로 맞춘다.
        if (rejectedMeanwhile.current) match.reload()
        rejectedMeanwhile.current = false
      },
    }
    // 연결이 끊겨 실패한 기권은 같은 요청 키로 다시 보내야 두 번 처리되지 않는다.
    if (forfeitRequest.error?.retryable) forfeitRequest.retry(callbacks)
    else forfeitRequest.send(undefined, callbacks)
  }

  return {
    after,
    lines,
    say,
    ended,
    outcome,
    finish,
    answering: request.isPending,
    failed: !ended && Boolean(request.error?.retryable),
    answer: (body, onSuccess) => request.send(body, callbacks(onSuccess)),
    retry: (onSuccess) => request.retry(callbacks(onSuccess)),
    forfeit,
    forfeiting: forfeitRequest.isPending,
    forfeitFailed: !ended && Boolean(forfeitRequest.error),
  }
}
