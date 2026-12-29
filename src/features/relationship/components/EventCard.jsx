import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import styles from './EventCard.module.css'

// 딸의 상태를 알리는 종이. actions에는 버튼을 넣는다.
export default function EventCard({ icon, title, line, warning, actions, tone = 'calm', className = '' }) {
  return (
    <Paper className={`${styles.card} ${className}`}>
      <h2 className={styles.title}>
        <Icon id={icon} size="lg" />
        {title}
      </h2>
      <p className={`${styles.line} ${styles[tone]}`}>{line}</p>
      {warning && <p className={styles.warning}>{warning}</p>}
      <div className={styles.actions}>{actions}</div>
    </Paper>
  )
}
