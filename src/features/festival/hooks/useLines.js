import { useCallback, useEffect, useState } from 'react'
import { pace } from '../../../store/paceStore'

// 딸과 상대의 말. 같은 말도 다시 뜨도록 번호를 함께 바꾼다.
export function useLines({ mine, theirs, delay }) {
  const [lines, setLines] = useState({ mine: { text: mine, no: 0 }, theirs: { text: '', no: 0 } })

  const say = useCallback((next) => {
    setLines((current) => ({
      mine: next.mine ? { text: next.mine, no: current.mine.no + 1 } : current.mine,
      theirs: next.theirs ? { text: next.theirs, no: current.theirs.no + 1 } : current.theirs,
    }))
  }, [])

  // 상대의 첫마디는 조금 늦게 나온다.
  useEffect(() => {
    const timer = setTimeout(() => say({ theirs }), pace(delay))
    return () => clearTimeout(timer)
  }, [say, theirs, delay])

  return { lines, say }
}
