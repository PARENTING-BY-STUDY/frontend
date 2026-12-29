import { useCallback, useEffect, useRef } from 'react'

// 화면을 떠나면 저절로 취소되는 타이머
export function useTimers() {
  const timers = useRef(new Set())

  const cancelAll = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current.clear()
  }, [])

  const after = useCallback((run, delay) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      run()
    }, delay)
    timers.current.add(timer)
  }, [])

  useEffect(() => cancelAll, [cancelAll])

  return { after, cancelAll }
}
