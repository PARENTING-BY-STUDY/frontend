import styles from './GradeMark.module.css'

const COLORS = {
  S: 'var(--grade-s)',
  A: 'var(--grade-a)',
  B: 'var(--grade-b)',
  C: 'var(--grade-c)',
}

export default function GradeMark({ grade, className = '' }) {
  return (
    <span className={`${styles.grade} ${className}`} style={{ background: COLORS[grade] }}>
      {grade}
    </span>
  )
}
