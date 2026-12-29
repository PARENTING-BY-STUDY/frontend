import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import { STEP_RESULTS } from '../api/documentsMock'
import styles from './ProcessSteps.module.css'

const STEPS = [
  { name: '원문 색인', icon: 'IC-80' },
  { name: '개념 관계', icon: 'IC-81' },
  { name: '정리 노트 · 문제', icon: 'IC-82' },
]

// 자료 처리 세 단계. step은 지금 단계, percent는 그 단계가 찬 정도
export default function ProcessSteps({ title, step, percent }) {
  return (
    <Paper className={styles.paper}>
      <h1 className={styles.title}>{title}</h1>
      {STEPS.map(({ name, icon }, index) => {
        const value = index < step ? 100 : index === step ? percent : 0
        return (
          <div key={name} className={index > step ? `${styles.step} ${styles.waiting}` : styles.step}>
            <Icon id={icon} size="lg" />
            <div>
              <b>{name}</b>
              <div
                className={styles.bar}
                role="progressbar"
                aria-label={name}
                aria-valuenow={Math.round(value)}
              >
                <i style={{ width: `${value}%` }} />
              </div>
              <small>{index < step ? STEP_RESULTS[index] : '\u00a0'}</small>
            </div>
          </div>
        )
      })}
    </Paper>
  )
}
