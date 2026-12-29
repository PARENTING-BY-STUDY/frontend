import styles from './Ledger.module.css'

// 펼친 장부(BK-02). left, right는 왼쪽·오른쪽 쪽의 내용
export default function Ledger({ left, right, className = '', ...props }) {
  return (
    <div className={`${styles.ledger} ${className}`} data-bubble-avoid="" {...props}>
      <div className={styles.page}>{left}</div>
      <div className={styles.page}>{right}</div>
    </div>
  )
}
