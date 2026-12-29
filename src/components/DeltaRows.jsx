import { STATS } from '../constants/game'
import styles from './DeltaRows.module.css'
import Icon from './Icon'

const ROWS = [...STATS, { key: 'gold', name: '금화', icon: 'IC-85' }]

// 스탯·금화 변화 목록. deltas: { knowledge: 1, stress: -5, gold: 100 }. 0인 값은 보이지 않는다.
export default function DeltaRows({ deltas }) {
  return ROWS.filter(({ key }) => deltas[key]).map(({ key, name, icon }) => {
    const value = deltas[key]
    // 스트레스는 줄어드는 쪽이 좋은 변화다.
    const good = key === 'stress' ? value < 0 : value > 0
    return (
      <div key={key} className={styles.row}>
        <span>
          {icon && <Icon id={icon} size="sm" />}
          {name}
        </span>
        <b className={good ? styles.up : styles.down}>{value > 0 ? `+${value}` : value}</b>
      </div>
    )
  })
}
