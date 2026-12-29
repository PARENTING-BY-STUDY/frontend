import styles from './Grade.module.css'

// 등급 도장. grade: 'S' ~ 'F'
export default function Grade({ grade }) {
  return (
    <span className={styles.grade} style={{ background: `var(--grade-${grade.toLowerCase()})` }}>
      {grade}
    </span>
  )
}
