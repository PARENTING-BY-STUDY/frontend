import styles from './HouseFront.module.css'

// 집 벽, 닫힌 문, 제목 간판. A1·A2·A3가 같은 배경을 쓴다.
export default function HouseFront() {
  return (
    <div className={styles.house}>
      <div className={styles.wall} />
      <h1 className={styles.title}>
        <small>어쩌다 보니</small>
        공부로 육아 중
      </h1>
      <div className={styles.door} />
    </div>
  )
}
