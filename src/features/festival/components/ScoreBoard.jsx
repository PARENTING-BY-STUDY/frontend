import styles from './ScoreBoard.module.css'

const widthOf = (score, max) => `${Math.min(100, Math.max(0, (score / max) * 100))}%`

export default function ScoreBoard({ round, daughterName, rivalName, score, max }) {
  return (
    <div className={styles.board} data-bubble-avoid="">
      <div className={styles.side}>
        <b>{daughterName}</b>
        <span className={styles.bar}>
          <i style={{ width: widthOf(score.my, max) }} />
        </span>
      </div>
      <div className={styles.middle}>
        <span>{round}</span>
        <em>
          {score.my} : {score.opponent}
        </em>
      </div>
      <div className={`${styles.side} ${styles.rival}`}>
        <b>{rivalName}</b>
        <span className={styles.bar}>
          <i style={{ width: widthOf(score.opponent, max) }} />
        </span>
      </div>
    </div>
  )
}
