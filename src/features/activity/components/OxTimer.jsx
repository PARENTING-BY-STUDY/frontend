import { useEffect, useEffectEvent, useState } from 'react'
import Icon from '../../../components/Icon'
import { OX_LIMIT_SEC } from '../hooks/useQuizSlot'
import styles from './OxTimer.module.css'

const TICK_MS = 100

// 남은 시간. deadline은 서버가 알려 준 남은 초로 정한 끝나는 시각이다.
export default function OxTimer({ deadline, running, onExpire }) {
  const [left, setLeft] = useState(OX_LIMIT_SEC)
  const expire = useEffectEvent(onExpire)

  useEffect(() => {
    if (!running) return undefined
    const tick = () => {
      const seconds = Math.min(OX_LIMIT_SEC, Math.max(0, (deadline - Date.now()) / 1000))
      setLeft(seconds)
      if (seconds > 0) return
      clearInterval(timer)
      expire()
    }
    const timer = setInterval(tick, TICK_MS)
    return () => clearInterval(timer)
  }, [deadline, running])

  return (
    <div className={styles.timer}>
      <Icon id="IC-90" size="sm" />
      <span className={styles.bar}>
        <i style={{ width: `${(left / OX_LIMIT_SEC) * 100}%` }} />
      </span>
      <b className={styles.seconds} role="timer">
        {Math.ceil(left)}
      </b>
    </div>
  )
}
