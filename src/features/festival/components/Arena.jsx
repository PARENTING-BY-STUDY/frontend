import styles from './Arena.module.css'

// 수확제 배경. 시상대는 결과 화면에서만 쓴다.
export default function Arena({ podium = false }) {
  return <div className={podium ? `${styles.arena} ${styles.podium}` : styles.arena} />
}
