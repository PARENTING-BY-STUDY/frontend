import { useEffect, useEffectEvent } from 'react'

// 화면 전체 단축키. 글자 배열과 상관없이 event.code(KeyO, Digit1…)로 구분한다.
export function useKeyPress(onPress, enabled = true) {
  const press = useEffectEvent((event) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
    onPress(event.code)
  })
  useEffect(() => {
    if (!enabled) return undefined
    const listen = (event) => press(event)
    document.addEventListener('keydown', listen)
    return () => document.removeEventListener('keydown', listen)
  }, [enabled])
}
