import Badge from '../../../components/Badge'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import { conditionsOf } from '../api/endingMock'
import styles from './LockedCard.module.css'

// 조건은 채웠지만 구독해야 볼 수 있는 엔딩
export default function LockedCard({ job }) {
  return (
    <Paper className={styles.card}>
      <h3 className={styles.title}>
        <Icon id="IC-69" size="sm" />
        {job}{' '}
        <Badge className={styles.badge}>구독</Badge>
      </h3>
      <div className={styles.conditions}>
        {conditionsOf(job).map((text) => (
          <span key={text}>{text}</span>
        ))}
      </div>
    </Paper>
  )
}
