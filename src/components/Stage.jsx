import { useEffect, useState } from 'react'
import { STAGE_HEIGHT, STAGE_WIDTH } from '../constants/stage'
import styles from './Stage.module.css'

const getScale = () =>
  Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT)

// 모든 화면은 1920x1140 좌표로 그리고, 창 크기에 맞춰 통째로 키우거나 줄인다.
export default function Stage({ children }) {
  const [scale, setScale] = useState(getScale)

  useEffect(() => {
    const fit = () => setScale(getScale())
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <div className={styles.viewport}>
      <div className={styles.backdrop} aria-hidden="true" />
      <main
        className={styles.stage}
        data-stage=""
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {children}
      </main>
    </div>
  )
}
