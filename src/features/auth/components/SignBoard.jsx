import styles from './SignBoard.module.css'

// 문 오른쪽 벽에 건 나무 팻말(SG-01). leaving이면 옆으로 치워진다. dense는 칸이 많은 회원가입용
export default function SignBoard({ title, leaving = false, dense = false, children, ...formProps }) {
  return (
    <div className={leaving ? `${styles.sign} ${styles.leaving}` : styles.sign}>
      <form
        className={dense ? `${styles.board} ${styles.dense}` : styles.board}
        noValidate
        {...formProps}
      >
        <h2 className={styles.title}>{title}</h2>
        {children}
      </form>
    </div>
  )
}
