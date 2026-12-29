import styles from './Verdict.module.css'

// 정답 / 오답 / 시간 끝 표시
export default function Verdict({ feedback }) {
  const text = feedback.timedOut ? '시간 끝' : feedback.correct ? '정답' : '오답'
  return (
    <span className={`${styles.verdict} ${feedback.correct ? styles.good : styles.bad}`} role="status">
      {text}
    </span>
  )
}
