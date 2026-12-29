import styles from './ArrivalBook.module.css'

const LEAVES = 20

// 위에서 떨어진 책의 표지와 속지가 왼쪽으로 넘어간다. 다 넘어가면 펼친 노트와 똑같아진다.
export default function ArrivalBook({ flipping, onSkip }) {
  return (
    <button
      type="button"
      className={`${styles.book} ${flipping ? styles.flipping : ''}`}
      aria-label="정리 노트 펼치기"
      data-bubble-avoid=""
      onClick={onSkip}
    >
      <span className={styles.shadow} />
      <span className={styles.base} />
      {Array.from({ length: LEAVES }, (_, index) => LEAVES - 1 - index).map((order) => (
        <span
          key={order}
          className={styles.leaf}
          style={{
            '--resting': 100 - order,
            '--turned': 200 + order,
            '--delay': `${(0.3 + order * 0.045).toFixed(3)}s`,
          }}
        >
          <i className={styles.front} />
          <i className={styles.back} />
        </span>
      ))}
      <span className={styles.cover}>
        <i className={styles.front} />
        <i className={styles.back} />
      </span>
    </button>
  )
}
