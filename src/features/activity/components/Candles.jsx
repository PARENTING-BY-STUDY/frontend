import Icon from '../../../components/Icon'
import styles from './Candles.module.css'

// 만점 촛대: 힌트 없이 앞에서부터 이어 맞힌 문항만큼 켜진다.
export default function Candles({ count, marks, hintUsed }) {
  const firstMiss = Array.from({ length: count }, (_, i) => marks[i] === true).indexOf(false)
  const lit = hintUsed ? 0 : firstMiss === -1 ? count : firstMiss
  return (
    <div className={`tip ${styles.candles}`} data-tip="만점">
      {Array.from({ length: count }, (_, i) => (
        <Icon key={i} id="IC-32" className={i < lit ? styles.candle : `${styles.candle} ${styles.off}`} />
      ))}
    </div>
  )
}
