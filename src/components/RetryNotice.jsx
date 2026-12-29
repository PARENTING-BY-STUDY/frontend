import LinkButton from './LinkButton'
import styles from './RetryNotice.module.css'

// 보내기 실패: 그 자리에서 다시 시도
export default function RetryNotice({ onRetry, linkClassName }) {
  return (
    <span className={styles.notice}>
      !
      <LinkButton className={linkClassName} onClick={onRetry}>
        다시 시도
      </LinkButton>
    </span>
  )
}
