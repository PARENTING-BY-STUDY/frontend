import { useEffect, useEffectEvent } from 'react'
import { pace } from '../../../store/paceStore'

const NEXT_MS = 1000

// 정답·오답을 1초 보여 준 뒤 저절로 다음 문항이나 결과로 넘어간다.
export function useAutoNext({ feedback, goNext }) {
  const next = useEffectEvent(goNext)
  useEffect(() => {
    if (!feedback) return undefined
    const timer = setTimeout(() => next(), pace(NEXT_MS))
    return () => clearTimeout(timer)
  }, [feedback])
}
