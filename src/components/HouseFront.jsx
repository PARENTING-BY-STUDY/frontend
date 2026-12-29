import styles from './HouseFront.module.css'

// 집 벽, 문, 제목 간판. A1·A2·A3가 같은 배경을 쓴다.
// onOpenDoor를 넘기면(A3) 문이 버튼이 되고 문 너머로 딸의 방이 보인다.
// step: 'closed' 닫힌 문 | 'open' 문이 열림 | 'near' 카메라가 문 안으로 다가감
export default function HouseFront({ step = 'closed', onOpenDoor }) {
  return (
    <div className={styles.house} data-step={step}>
      {onOpenDoor && <div className={styles.room} />}
      <div className={styles.camera}>
        <div className={styles.wall} />
        <h1 className={styles.title}>
          <small>어쩌다 보니</small>
          공부로 육아 중
        </h1>
        <div className={styles.hinge}>
          {onOpenDoor ? (
            <button
              type="button"
              className={`${styles.door} ${styles.handle}`}
              aria-label="문 열기"
              onClick={onOpenDoor}
            />
          ) : (
            <div className={styles.door} />
          )}
        </div>
      </div>
    </div>
  )
}
