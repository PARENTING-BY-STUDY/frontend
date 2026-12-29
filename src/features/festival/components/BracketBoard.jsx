import styles from './BracketBoard.module.css'

// 게시판 그림(BD-01) 속 대진 줄의 자리. x·width·ys는 그림 원본(760x600) 좌표
const SCALE = 1020 / 760
const NAME_HEIGHT = 33
const COLUMNS = [
  { x: 118, width: 148, ys: [185, 217, 250, 283, 317, 349, 381, 413] },
  { x: 270, width: 118, ys: [201, 266, 332, 397] },
  { x: 392, width: 120, ys: [234, 364] },
  { x: 517, width: 124, ys: [299] },
]

const nameClass = ({ mine, current, out }) =>
  [styles.name, mine && styles.mine, current && styles.current, out && styles.out]
    .filter(Boolean)
    .join(' ')

export default function BracketBoard({ columns, champion }) {
  const place = (column, row) => ({
    left: COLUMNS[column].x * SCALE,
    top: COLUMNS[column].ys[row] * SCALE - NAME_HEIGHT,
    width: COLUMNS[column].width * SCALE,
  })

  return (
    <div className={styles.board}>
      {columns.map((slots, column) =>
        slots.map(
          (slot, row) =>
            slot && (
              <div
                key={`${column}-${slot.entrantId}`}
                className={styles.slot}
                style={place(column, row)}
                data-bubble-avoid=""
              >
                <div className={nameClass(slot)}>{slot.name}</div>
              </div>
            ),
        ),
      )}
      {champion && (
        <div className={styles.slot} style={place(3, 0)} data-bubble-avoid="">
          <div className={`${styles.name} ${styles.champion}`}>{champion.name}</div>
        </div>
      )}
    </div>
  )
}
