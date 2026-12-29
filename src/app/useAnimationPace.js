import { useEffect } from 'react'
import { usePaceStore } from '../store/paceStore'
import { useIsDeveloper } from '../utils/developer'

const setRate = (rate) =>
  document.getAnimations().forEach((animation) => {
    // 계속 반복하는 움직임은 기다림과 상관없어 그대로 둔다.
    if (animation.effect?.getTiming().iterations === Infinity) return
    if (animation.playbackRate !== rate) animation.playbackRate = rate
  })

// 고른 배속을 CSS 움직임에도 적용한다.
export function useAnimationPace() {
  const developer = useIsDeveloper()
  const speed = usePaceStore((state) => state.speed)
  const rate = developer ? speed : 1

  useEffect(() => {
    if (rate === 1) return undefined
    let frame = requestAnimationFrame(function apply() {
      setRate(rate)
      frame = requestAnimationFrame(apply)
    })
    return () => {
      cancelAnimationFrame(frame)
      setRate(1)
    }
  }, [rate])
}
