import { useEffect, useState } from 'react'
import { pace } from '../../../store/paceStore'

const TICK_MS = 90
const TICK = 8
// 서버는 처리 중 단계를 알려 주지 않는다. 기다리는 동안에는 천천히 채우고 마지막 단계에서 멈춰 둔다.
const WAITING_TICK = 0.6
const WAITING_MAX = 92
const LAST = 2
const RESULT_MS = 500

// failedStep·retryFromStep → 화면의 세 단계
const STEP_OF = {
  TEXT_EXTRACTION: 0,
  INDEXING: 0,
  CONCEPT_EXTRACTION: 1,
  CURRICULUM: 2,
  CONTENT_GENERATION: 2,
}

export const stepOf = (stage) => STEP_OF[stage] ?? 0

// 처리 상태에 맞춰 { step, percent }를 채운다. READY면 끝까지 채우고 done이 true가 된다.
export function useStepProgress(status, failedStep) {
  const [progress, setProgress] = useState({ step: 0, percent: 0 })
  const [done, setDone] = useState(false)
  const isFilled = progress.step > LAST

  useEffect(() => {
    if (!status || status === 'FAILED' || isFilled) return undefined
    const ready = status === 'READY'
    const timer = setInterval(() => {
      setProgress(({ step, percent }) => {
        const next = percent + (ready ? TICK : WAITING_TICK)
        if (!ready && step === LAST) return { step, percent: Math.max(percent, Math.min(next, WAITING_MAX)) }
        return next >= 100 ? { step: step + 1, percent: 0 } : { step, percent: next }
      })
    }, pace(TICK_MS))
    return () => clearInterval(timer)
  }, [status, isFilled])

  useEffect(() => {
    if (!isFilled) return undefined
    const timer = setTimeout(() => setDone(true), pace(RESULT_MS))
    return () => clearTimeout(timer)
  }, [isFilled])

  const restart = (stage) => setProgress({ step: stepOf(stage), percent: 0 })

  // 실패하면 서버가 알려 준 단계에서 멈춘 모습을 보여 준다.
  if (status === 'FAILED') return { step: stepOf(failedStep), percent: 48, done: false, restart }
  return { ...progress, done, restart }
}
