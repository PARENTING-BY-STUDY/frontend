import styles from './SubscribeBadge.module.css'

// 민트색 구독 배지. onClick이 있으면 버튼이다.
export default function SubscribeBadge({ onClick, children }) {
  if (!onClick) return <span className={styles.badge}>{children}</span>
  return (
    <button type="button" className={styles.badge} onClick={onClick}>
      {children}
    </button>
  )
}
