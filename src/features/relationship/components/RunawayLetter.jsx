import Button from '../../../components/Button'
import RetryNotice from '../../../components/RetryNotice'
import styles from './RunawayLetter.module.css'

// 찢긴 편지와 넘어가는 달
export default function RunawayLetter({ name, month, busy, failed, onNext, onRetry }) {
  return (
    <>
      <div className={styles.letter}>
        <p className={styles.line}>아빠한테.</p>
        <p className={styles.line}>
          <s>미안해</s> 아니, 하나도 안 미안해.
        </p>
        <p className={styles.line}>
          공부, 공부, 또 공부. 이 집 <u>지긋지긋해</u>.
        </p>
        <p className={`${styles.line} ${styles.big}`}>나 나가. 찾지 마.</p>
        <p className={styles.line}>찾아와도 안 돌아가.</p>
        <p className={`${styles.line} ${styles.sign}`}>— {name}</p>
        <p className={styles.postscript}>추신. 내 방 물건 손대지 마.</p>
        <div className={styles.actions}>
          {failed && <RetryNotice onRetry={onRetry} />}
          <Button primary disabled={busy} onClick={onNext}>
            다음 달
          </Button>
        </div>
      </div>
      <div className={styles.monthPanel}>
        <div className={styles.month} role="status">
          {month}
          <small>월</small>
        </div>
      </div>
    </>
  )
}
