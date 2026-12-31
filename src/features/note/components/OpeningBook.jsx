import styles from './OpeningBook.module.css'

// 표지를 따라 넘어가는 속지 수. 자주 보는 화면이라 적게 넘겨 짧게 끝낸다.
const LEAVES = 5

// 노트가 펼쳐지는 데 걸리는 시간. OpeningBook.module.css의 마지막 속지가 다 넘어가는 때와 맞춘다.
export const OPENING_MS = 1000

// 덮인 노트가 펼쳐지는 모습. 다 펼쳐지면 글이 없는 NoteBook과 똑같아 보인다.
// 새 내용이 왔을 때 책이 떨어지는 모습은 ArrivalBook이 따로 그린다.
// onSkip: 책을 누르면 기다리지 않고 바로 노트를 보여 준다.
export default function OpeningBook({ onSkip }) {
  return (
    <button
      type="button"
      className={styles.book}
      aria-label="정리 노트 바로 보기"
      data-bubble-avoid=""
      onClick={onSkip}
    >
      {/* 표지가 넘어가면 드러나는 오른쪽 쪽 */}
      <span className={styles.base} />
      {Array.from({ length: LEAVES }, (_, order) => (
        // order가 작을수록 위에 있는 속지라서 먼저 넘어간다.
        <span key={order} className={styles.leaf} style={{ '--order': order }}>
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
