import { useEffect, useRef, useState } from 'react'
import { STAGE_HEIGHT, STAGE_WIDTH } from '../constants/stage'
import styles from './Stage.module.css'

const calcScale = (width, height) =>
  Math.max(0.1, Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT))

// 모든 화면은 1920x1140 좌표로 그리고, 남은 무대 영역 크기에 맞춰 비율을 유지하며 축소·확대한다.
export default function Stage({ children, bottomSlot = null }) {
  const areaRef = useRef(null)
  const [scale, setScale] = useState(() => calcScale(window.innerWidth, window.innerHeight))

  useEffect(() => {
    const area = areaRef.current
    if (!area) return undefined
    const fit = () => setScale(calcScale(area.clientWidth, area.clientHeight))
    fit()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(fit)
      observer.observe(area)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <div className={styles.viewport}>
      <div ref={areaRef} className={styles.stageArea}>
        <div className={styles.backdrop} aria-hidden="true" />
        <main
          className={styles.stage}
          data-stage=""
          style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        >
          {children}
        </main>
      </div>
      {bottomSlot}
    </div>
  )
}
